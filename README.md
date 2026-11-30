# SmartSpend ReactJS Project

## Requirements
- Node.js (LTS version)
- VS Code or another code editor
- Internet connection for the Google Fonts stylesheet (the app itself runs locally)

## Run the project
1. Extract the ZIP file.
2. Open the `SmartSpend` folder in VS Code.
3. Open Terminal > New Terminal.
4. Run:

   npm install

5. Then run:

   npm run dev

6. Open the local URL printed by Vite (usually http://localhost:5173).

## Build for deployment
Run:

   npm run build

Vite creates the production website inside the `dist` folder.

## Included features
- React single-page application with React Router DOM navigation
- Dashboard summary cards, allowance progress, spending chart and category chart
- Add, edit, delete and search transactions
- Budget, analytics, savings goals and settings sections
- Local browser storage using localStorage
- Simulated payment import for demonstration

## Important project note
This is a frontend-only college demonstration. It does not connect to a real bank, UPI app, card, or payment gateway. Transactions and settings are stored in the current browser using localStorage. Clearing browser site data may remove them.

## Deployment
Push the project folder to GitHub, then import the repository into Vercel or Netlify. For a Vite project, the build command is `npm run build` and the output directory is `dist`.
