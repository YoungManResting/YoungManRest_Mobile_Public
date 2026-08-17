const { withAppBuildGradle } = require('expo/config-plugins');

/**
 * expo-build-properties가 지원하지 않는 Android implementation 항목을 Prebuild에 주입한다.
 * @type {import('expo/config-plugins').ConfigPlugin<{ adapterVersion: string }>}
 */
const withPangleAndroidAdapter = (expoConfig, { adapterVersion }) =>
  withAppBuildGradle(expoConfig, (gradleConfig) => {
    const dependency = `implementation 'com.google.ads.mediation:pangle:${adapterVersion}'`;
    const contents = gradleConfig.modResults.contents;
    if (contents.includes(dependency)) return gradleConfig;

    const dependenciesBlock = 'dependencies {';
    if (!contents.includes(dependenciesBlock)) {
      throw new Error('[pangle] android/app/build.gradle 의 dependencies 블록을 찾지 못했습니다.');
    }

    gradleConfig.modResults.contents = contents.replace(
      dependenciesBlock,
      `${dependenciesBlock}\n    // Pangle SDK + Google Mobile Ads mediation adapter\n    ${dependency}`,
    );
    return gradleConfig;
  });

module.exports = withPangleAndroidAdapter;
