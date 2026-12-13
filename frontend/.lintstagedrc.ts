export default {
  '*.{js,ts,vue}': ['eslint --fix'],
  '*.{vue,css,scss}': ['stylelint --fix'],
  '*.{js,ts,vue,json,css,scss,md}': ['prettier --write'],
  '*.{vue,ts}': [() => 'vue-tsc --build'],
};
