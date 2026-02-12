module.exports = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx|mdx)"],
  addons: ["@storybook/addon-links", "@storybook/addon-a11y", "@storybook/addon-themes"],
  framework: {
    name: "@storybook/react-vite",
    options: {}
  },
  async viteFinal(config) {
    config.css = {
      ...config.css,
      postcss: {
        plugins: [require("@tailwindcss/postcss")(), require("autoprefixer")()]
      }
    };
    config.esbuild = {
      ...config.esbuild,
      jsx: "automatic"
    };
    return config;
  },
  docs: {
    autodocs: false
  }
};
