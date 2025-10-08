# WarpInsight
We empower teams to chart, analyze, and converse with their website universe — by URL, sitemap, or CSV

To start the React frontend in Dev: npm run dev 

To start the Fast Api backend: uvicorn app.main:app --reload --port 8000

npm

npm install zustand
npm install -D @redux-devtools/extension
npm install lucide-react

## zustand

What it is: Zustand provides a straightforward way to manage and share application state without a lot of boilerplate code. It uses simple hooks and is designed to be minimalistic and easy to use.

What it's for: It manages data (the "state") that needs to be accessed and updated across different components in your application, such as user login status, shopping cart items, or theme settings.

## redux-devtools/extension

What it is: This package enables your state management system (like Redux, or in this case, Zustand) to connect to the browser extension called "Redux DevTools."

What it's for: It's a debugging tool that allows you to inspect, track, and time-travel through every state change (action) that occurs in your application. This is extremely helpful for finding bugs and understanding the flow of data.

Why it's optional: It's optional because it's only needed for debugging during development, not for the final production build of your application. The -D flag ensures it's installed as a devDependency.