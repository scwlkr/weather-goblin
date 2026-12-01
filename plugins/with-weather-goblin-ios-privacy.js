const fs = require('node:fs');
const path = require('node:path');

const plist = require('@expo/plist').default;
const {
  IOSConfig,
  withEntitlementsPlist,
  withInfoPlist,
  withXcodeProject,
} = require('expo/config-plugins');

const WIDGET_TARGET = 'ExpoWidgetsTarget';
const PRIVACY_FILE = 'PrivacyInfo.xcprivacy';
const WIDGET_INDEX = path.join(WIDGET_TARGET, 'index.swift');

function withMinimalAppCapabilities(config) {
  config = withEntitlementsPlist(config, (mod) => {
    delete mod.modResults['aps-environment'];
    return mod;
  });

  return withInfoPlist(config, (mod) => {
    delete mod.modResults.NSSupportsLiveActivities;
    delete mod.modResults.NSSupportsLiveActivitiesFrequentUpdates;
    return mod;
  });
}

function withWidgetPrivacyManifest(config) {
  return withXcodeProject(config, (mod) => {
    const target = mod.modResults.pbxTargetByName(WIDGET_TARGET);
    const targetUuid = mod.modResults.findTargetKey(WIDGET_TARGET);
    if (!target || !targetUuid) {
      throw new Error(`${WIDGET_TARGET} must exist before adding its privacy manifest.`);
    }

    const relativePath = path.join(WIDGET_TARGET, PRIVACY_FILE);
    const absolutePath = path.join(mod.modRequest.platformProjectRoot, relativePath);
    const contents = plist.build({
      NSPrivacyTracking: false,
      NSPrivacyTrackingDomains: [],
      NSPrivacyCollectedDataTypes: [],
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['1C8F.1'],
        },
      ],
    });

    fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
    fs.writeFileSync(absolutePath, contents);

    const widgetIndexPath = path.join(mod.modRequest.platformProjectRoot, WIDGET_INDEX);
    if (fs.existsSync(widgetIndexPath)) {
      const widgetIndex = fs.readFileSync(widgetIndexPath, 'utf8');
      fs.writeFileSync(
        widgetIndexPath,
        widgetIndex.replace('\n    WidgetLiveActivity()', '')
      );
    }

    IOSConfig.XcodeUtils.getBuildConfigurationsForListId(
      mod.modResults,
      target.buildConfigurationList
    ).forEach(([, buildConfiguration]) => {
      buildConfiguration.buildSettings.TARGETED_DEVICE_FAMILY = '1';
      buildConfiguration.buildSettings.INFOPLIST_KEY_CFBundleDisplayName = '"Weather Goblin"';
    });

    if (!mod.modResults.hasFile(relativePath)) {
      const hasResourcesPhase = target.buildPhases.some(
        (buildPhase) => buildPhase.comment === 'Resources'
      );
      if (!hasResourcesPhase) {
        mod.modResults.addBuildPhase(
          [],
          'PBXResourcesBuildPhase',
          'Resources',
          targetUuid
        );
      }

      mod.modResults = IOSConfig.XcodeUtils.addResourceFileToGroup({
        filepath: PRIVACY_FILE,
        groupName: WIDGET_TARGET,
        isBuildFile: true,
        project: mod.modResults,
        targetUuid,
      });
    }

    return mod;
  });
}

module.exports = function withWeatherGoblinIosPrivacy(config) {
  return withWidgetPrivacyManifest(withMinimalAppCapabilities(config));
};
