from aws_cdk import (
    Duration,
    Stack,
    RemovalPolicy,
    CfnOutput,
    Fn,
    aws_s3 as s3,
    aws_cloudfront as cloudfront,
    aws_cloudfront_origins as origins,
    aws_elasticloadbalancingv2 as elbv2,
    aws_iam as iam,
    Tags,
)
from constructs import Construct
from typing import Dict, Any, Optional
from . import config, get_project_env


class CapstoneWebApp(Stack):
    """
    Static webapp Stack with Dependency Injection pattern.
    Configuration can be injected for better testability and flexibility.
    """

    def __init__(
        self,
        scope: Construct,
        construct_id: str,
        project_name: str = "epocket",
        stage: str = "dev",
        cfg: Optional[Dict[str, Dict[str, Any]]] = None,
        **kwargs,
    ) -> None:
        super().__init__(scope, construct_id, **kwargs)

        # Dependency Injection: Use provided config or load default
        self.cfg = cfg if cfg is not None else config()

        # Initialize project variables from config helper
        self.project_env = get_project_env(project_name, stage)

        # ── Stack-level tags (propagate to every resource in this stack) ─────
        Tags.of(self).add("Project", project_name)
        Tags.of(self).add("Environment", stage)
        Tags.of(self).add("ManagedBy", "cdk")
        Tags.of(self).add("Stack", "staticwebapp")

        # S3 Bucket for static webapp hosting
        webapp_bucket = s3.Bucket(
            self,
            f"{self.project_env}-webapp-bucket",
            bucket_name=f"{self.project_env}-webapp-bucket",
            # Security: Allow CloudFront OAC access
            public_read_access=False,
            block_public_access=s3.BlockPublicAccess(
                block_public_acls=True,
                ignore_public_acls=True,
                block_public_policy=False,  # Allow bucket policy for OAC
                restrict_public_buckets=False,  # Allow bucket policy for OAC
            ),
            # Bucket management - configured for complete destruction
            removal_policy=RemovalPolicy.DESTROY,  # Allow bucket to be destroyed
            auto_delete_objects=True,  # Automatically delete all objects before destroying bucket
        )

        # Add tags to S3 bucket
        Tags.of(webapp_bucket).add("Name", f"{self.project_env}-webapp-bucket")

        # CloudFront Origin Access Control (OAC) - Modern replacement for OAI
        origin_access_control = cloudfront.CfnOriginAccessControl(
            self,
            "OriginAccessControl",
            origin_access_control_config=cloudfront.CfnOriginAccessControl.OriginAccessControlConfigProperty(
                description=self.cfg["CloudFront"]["oac_description"],
                name=f"{self.project_env}-oac",
                origin_access_control_origin_type="s3",
                signing_behavior="always",
                signing_protocol="sigv4",
            ),
        )

        # Ensure OAC can be destroyed
        origin_access_control.apply_removal_policy(RemovalPolicy.DESTROY)

        # CloudFront Function for SPA routing — rewrites URIs that don't look
        # like static files to /index.html so React Router handles them.
        # Attached ONLY to the default (S3) behavior so /api/* errors are never
        # masked by an index.html fallback.
        spa_rewrite_fn = cloudfront.Function(
            self,
            "SpaRewriteFunction",
            function_name=f"{self.project_env}-spa-rewrite",
            code=cloudfront.FunctionCode.from_inline(
                "function handler(event) {\n"
                "  var request = event.request;\n"
                "  var uri = request.uri;\n"
                "  if (uri !== '/' && !uri.includes('.')) {\n"
                "    request.uri = '/index.html';\n"
                "  }\n"
                "  return request;\n"
                "}"
            ),
            runtime=cloudfront.FunctionRuntime.JS_2_0,
            comment="SPA rewrite: non-file URIs → /index.html (default behavior only)",
        )

        # CloudFront Distribution
        distribution = cloudfront.Distribution(
            self,
            "WebappDistribution",
            default_behavior=cloudfront.BehaviorOptions(
                origin=origins.S3BucketOrigin(bucket=webapp_bucket, origin_id=f"{self.project_env}-origin"),
                # Security: Redirect HTTP to HTTPS
                viewer_protocol_policy=cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
                # Caching: Use CloudFront's managed caching policy optimized for SPA
                cache_policy=cloudfront.CachePolicy.CACHING_OPTIMIZED_FOR_UNCOMPRESSED_OBJECTS,
                # Compression
                compress=True,
                # Allow common HTTP methods
                allowed_methods=cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
                cached_methods=cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
                # SPA routing via CloudFront Function (scoped to this behavior only)
                function_associations=[
                    cloudfront.FunctionAssociation(
                        function=spa_rewrite_fn,
                        event_type=cloudfront.FunctionEventType.VIEWER_REQUEST,
                    ),
                ],
            ),
            # Default document for root requests
            default_root_object=self.cfg["S3"]["default_root_object"],
            # No distribution-wide error_responses — SPA routing is handled by
            # the CloudFront Function on the default behavior only, so /api/*
            # errors pass through to the caller unmasked.
            # Additional settings
            enable_ipv6=True,
            price_class=getattr(cloudfront.PriceClass, self.cfg["CloudFront"]["price_class"]),
            comment=self.cfg["CloudFront"]["comment"],
        )

        # Ensure CloudFront distribution can be destroyed and configure OAC
        cfn_distribution = distribution.node.default_child
        cfn_distribution.apply_removal_policy(RemovalPolicy.DESTROY)
        cfn_distribution.add_property_override("DistributionConfig.Origins.0.OriginAccessControlId", origin_access_control.get_att("Id"))

        # Add tags to CloudFront distribution
        Tags.of(distribution).add("Name", f"{self.project_env}-cloudfront-distribution")

        # Add to the bucket's own policy: S3 allows only one BucketPolicy per bucket
        webapp_bucket.add_to_resource_policy(
            iam.PolicyStatement(
                sid=f"{self.project_env}-cloudfront-policy",
                effect=iam.Effect.ALLOW,
                principals=[iam.ServicePrincipal("cloudfront.amazonaws.com")],
                actions=[self.cfg["IAM"]["policy_action"]],
                resources=[f"{webapp_bucket.bucket_arn}/*"],
                conditions={"StringEquals": {"AWS:SourceArn": f"arn:aws:cloudfront::{self.account}:distribution/{distribution.distribution_id}"}},
            )
        )

        # Outputs for easy reference
        CfnOutput(self, "BucketName", value=webapp_bucket.bucket_name, description=self.cfg["Outputs"]["bucket_name_description"])
        CfnOutput(self, "DistributionId", value=distribution.distribution_id, description=self.cfg["Outputs"]["distribution_id_description"])
        CfnOutput(
            self,
            "DistributionDomainName",
            value=distribution.distribution_domain_name,
            description=self.cfg["Outputs"]["distribution_domain_description"],
        )
        CfnOutput(
            self, "WebappURL", value=f"https://{distribution.distribution_domain_name}", description=self.cfg["Outputs"]["webapp_url_description"]
        )
