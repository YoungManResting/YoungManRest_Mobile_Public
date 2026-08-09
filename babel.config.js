module.exports = (api) => {
  api.cache(true);
  return {
    // babel-preset-expo 가 expo-router / reanimated(worklets) 플러그인을 자동 포함한다.
    presets: ['babel-preset-expo'],
  };
};
