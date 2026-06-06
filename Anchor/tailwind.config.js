/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'wechat-green': '#07C160',
        'wechat-red': '#FA5151',
        'wechat-dark': '#1F1F1F',
        'wechat-gray': '#888888',
      },
    },
  },
  plugins: [],
};
