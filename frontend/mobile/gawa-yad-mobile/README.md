# GawaYad

The `libs/gawa-yad` directory contains the requested domain, data-access, and UI
module structure. These modules are placeholders; the app remains the Nx starter
until its features and data requirements are defined.

For mobile development, use `npx nx run @gawa-yad/gawa-yad:run-ios` or
`npx nx run @gawa-yad/gawa-yad:run-android` after installing the platform
prerequisites. Install iOS pods with `npx nx run @gawa-yad/gawa-yad:pod-install`.
The iOS app target disables Xcode user-script sandboxing because CocoaPods'
framework-copy script needs access to framework contents.
For Android builds, install JDK 21; Gradle automatically selects it for the
build daemon. If it is not detected, set `JAVA_HOME` to its installation.
The Android debug keystore is not tracked. For a fresh checkout, copy the
standard Android debug keystore from `~/.android/debug.keystore` to
`apps/gawa-yad/android/app/debug.keystore` before building.
The map uses Apple Maps on iOS. Android requires a Google Maps SDK for Android
API key: enable that SDK, restrict the key to the Android app, and provide it
as `MAPS_API_KEY` in the build environment or as a Gradle property. Rebuild the
app after configuring it. Without a key, Android shows a setup message instead
of a blank map. The map is a Metro Manila overview; contractor coordinates are
not yet available. The web preview shows a mobile-only map notice.
On the discovery screen, drag or tap the contractor list handle to expand or
collapse it; the list scrolls independently of the map.
On iOS 26 and later, the floating navigation uses the system Liquid Glass
effect; older iOS versions use an opaque background. After dependency changes,
reinstall iOS pods and rebuild the native app.
Contractor profiles display available data and mark missing portfolio, review,
and performance details as unavailable. Favorites last for the current app
session. The Hire action opens the sample project scope; it does not book a
contractor.
The project scope and milestone data are a sample, not a contractor booking.
Scope edits and sample approval last only while the project screen is open.
Milestone review updates in-memory sample status and does not release a payment.
Milestone dates are shown without estimating task durations or progress.
Both native apps use the identifier `com.bawitech.app`. If an existing Android
build reports references to the old package, run `./gradlew clean` from
`apps/gawa-yad/android` before rebuilding.
Shared libraries can be imported using `@gawa-yad/gawa-yad/domain`,
`@gawa-yad/gawa-yad/data-access`, and `@gawa-yad/gawa-yad/ui`.
UI controls use React Native Paper with the GawaYad colors configured in the
app's Paper theme. Custom brand icons and the native map remain platform-specific.

The master icon is `apps/gawa-yad/assets/brand/gawa-yad-icon.svg`. Its
generated images are used by the app configuration, native icon catalogs, and
launch screens, which display “Powered by Bawi Tech Inc.”

<a alt="Nx logo" href="https://nx.dev" target="_blank" rel="noreferrer"><img src="https://raw.githubusercontent.com/nrwl/nx/master/images/nx-logo.png" width="45"></a>

✨ Your new, shiny [Nx workspace](https://nx.dev) is ready ✨.

[Learn more about this workspace setup and its capabilities](https://nx.dev/nx-api/react-native?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or run `npx nx graph` to visually explore what was created. Now, let's get you up to speed!

## Run tasks

To run the dev server for your app, use:

```sh
npx nx serve gawa-yad
```

To create a production bundle:

```sh
npx nx build gawa-yad
```

To see all available targets to run for a project, run:

```sh
npx nx show project gawa-yad
```

These targets are either [inferred automatically](https://nx.dev/concepts/inferred-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or defined in the `project.json` or `package.json` files.

[More about running tasks in the docs &raquo;](https://nx.dev/features/run-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Add new projects

While you could add new projects to your workspace manually, you might want to leverage [Nx plugins](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) and their [code generation](https://nx.dev/features/generate-code?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) feature.

Use the plugin's generator to create new projects.

To generate a new application, use:

```sh
npx nx g @nx/react-native:app demo
```

To generate a new library, use:

```sh
npx nx g @nx/react:lib mylib
```

You can use `npx nx list` to get a list of installed plugins. Then, run `npx nx list <plugin-name>` to learn about more specific capabilities of a particular plugin. Alternatively, [install Nx Console](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) to browse plugins and generators in your IDE.

[Learn more about Nx plugins &raquo;](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) | [Browse the plugin registry &raquo;](https://nx.dev/plugin-registry?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Set up CI!

### Step 1

To connect to Nx Cloud, run the following command:

```sh
npx nx connect
```

Connecting to Nx Cloud ensures a [fast and scalable CI](https://nx.dev/ci/intro/why-nx-cloud?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) pipeline. It includes features such as:

- [Remote caching](https://nx.dev/ci/features/remote-cache?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task distribution across multiple machines](https://nx.dev/ci/features/distribute-task-execution?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Automated e2e test splitting](https://nx.dev/ci/features/split-e2e-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task flakiness detection and rerunning](https://nx.dev/ci/features/flaky-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

### Step 2

Use the following command to configure a CI workflow for your workspace:

```sh
npx nx g ci-workflow
```

[Learn more about Nx on CI](https://nx.dev/ci/intro/ci-with-nx#ready-get-started-with-your-provider?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Install Nx Console

Nx Console is an editor extension that enriches your developer experience. It lets you run tasks, generate code, and improves code autocompletion in your IDE. It is available for VSCode and IntelliJ.

[Install Nx Console &raquo;](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Useful links

Learn more:

- [Learn more about this workspace setup](https://nx.dev/nx-api/react-native?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Learn about Nx on CI](https://nx.dev/ci/intro/ci-with-nx?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Releasing Packages with Nx release](https://nx.dev/features/manage-releases?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [What are Nx plugins?](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

And join the Nx community:

- [Discord](https://go.nx.dev/community)
- [Follow us on X](https://twitter.com/nxdevtools) or [LinkedIn](https://www.linkedin.com/company/nrwl)
- [Our Youtube channel](https://www.youtube.com/@nxdevtools)
- [Our blog](https://nx.dev/blog?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
