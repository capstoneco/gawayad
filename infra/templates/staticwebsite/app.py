#!/usr/bin/env python3
import os

import aws_cdk as cdk

from staticwebsite.capstone_webapp import CapstoneWebApp
from staticwebsite import config, get_project_env


app = cdk.App()

# Load configuration
cfg = config()

# Get project environment from config
project_name = cfg.get("DEFAULT", {}).get("project_name", "epocket")
environment = cfg.get("DEFAULT", {}).get("environment", "dev")
project_env = get_project_env(project_name, environment)

CapstoneWebApp(
    app,
    f"{project_env}-static-website",
    project_name=project_name,
    stage=environment,
    cfg=cfg,
    env=cdk.Environment(
        account=os.getenv("CDK_DEFAULT_ACCOUNT"),
        region=os.getenv("CDK_DEFAULT_REGION"),
    ),
)

app.synth()
