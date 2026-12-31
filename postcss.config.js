const config = {
  plugins: {
    "postcss-flexbugs-fixes": {},
    "postcss-import": {},
    "postcss-preset-env": {
      autoprefixer: {
        flexbox: "no-2009",
      },
      stage: 3,
      features: {
        "custom-properties": false,
      },
    },
    "postcss-custom-media": {},
  },
};

export default config;
