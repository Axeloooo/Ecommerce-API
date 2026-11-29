[![CI](https://github.com/Axeloooo/eCommerce-Backend/actions/workflows/ci.yml/badge.svg)](https://github.com/Axeloooo/eCommerce-Backend/actions/workflows/ci.yml) ![Website](https://img.shields.io/website?url=https%3A%2F%2Fecommerce-api-production-c90c.up.railway.app%2F&logo=railway) ![GitHub pull requests](https://img.shields.io/github/issues-pr/Axeloooo/Ecommerce-API?logo=github)
 ![GitHub commit activity (branch)](https://img.shields.io/github/commit-activity/t/Axeloooo/Ecommerce-API?logo=github) ![GitHub contributors](https://img.shields.io/github/contributors/Axeloooo/Ecommerce-API?logo=github) ![GitHub tag (with filter)](https://img.shields.io/github/v/tag/Axeloooo/Ecommerce-API?logo=Github) ![GitHub](https://img.shields.io/github/license/Axeloooo/Ecommerce-API?logo=github)

# Ecommerce API - Game Heaven 🎮

<div align="center">
  <img src="https://github.com/Axeloooo/Ecommerce-API/assets/106788226/89bcaf74-f2b1-400c-bd09-976c55110cd9.gif" alt="gif">
</div>

## Tech Stack 👨🏼‍💻

![railway](https://img.shields.io/badge/Railway-0B0D0E.svg?style=for-the-badge&logo=Railway&logoColor=white)
![nodejs](https://img.shields.io/badge/Node.js-339933.svg?style=for-the-badge&logo=nodedotjs&logoColor=white)
![javascript](https://img.shields.io/badge/JavaScript-F7DF1E.svg?style=for-the-badge&logo=JavaScript&logoColor=black)
![express](https://img.shields.io/badge/Express-000000.svg?style=for-the-badge&logo=Express&logoColor=white)
![passport](https://img.shields.io/badge/Passport-34E27A.svg?style=for-the-badge&logo=Passport&logoColor=white)
![stripe](https://img.shields.io/badge/Stripe-008CDD.svg?style=for-the-badge&logo=Stripe&logoColor=white)
![mongodb](https://img.shields.io/badge/MongoDB-47A248.svg?style=for-the-badge&logo=MongoDB&logoColor=white)
![mongoose](https://img.shields.io/badge/Mongoose-880000.svg?style=for-the-badge&logo=Mongoose&logoColor=white)
![mocha](https://img.shields.io/badge/Mocha-8D6748.svg?style=for-the-badge&logo=Mocha&logoColor=white)
![chai](https://img.shields.io/badge/Chai-A30701.svg?style=for-the-badge&logo=Chai&logoColor=white)
![githubactions](https://img.shields.io/badge/GitHub%20Actions-2088FF.svg?style=for-the-badge&logo=GitHub-Actions&logoColor=white)
![postman](https://img.shields.io/badge/Postman-FF6C37.svg?style=for-the-badge&logo=Postman&logoColor=white)
![macos](https://img.shields.io/badge/macOS-000000.svg?style=for-the-badge&logo=macOS&logoColor=white)


## Quickstart ⚡️

To quickly set up and launch the Ecommerce API project on your local machine, follow the steps below:

1. Open the terminal and clone the repository.

```zsh
git clone git@github.com:Axeloooo/Ecommerce-API.git
```

2. Navigate to the project source root.

```zsh
cd Ecommerce-API
```

3. Install the required dependencies.

```zsh
npm install
```

4. Launch the project in your localhost.

```zsh
npm run dev
```

5. Open the project in your favorite web browser using the following link.

```zsh
http://localhost:8080
```

Make sure you have completed all the steps above to set up and run the Ecommerce API project in localhost successfully. If you encounter any issues, refer to the project's documentation or seek assistance from the project maintainers.

## Configuration 🔐

The API reads its settings from environment variables (or a `.env` file):

- `MONGO_URL` / `MONGO_TESTING_URL`: MongoDB connection strings.
- `PERSISTANCE`: `MONGO` or `MEMORY`.
- `SESSION_SECRET`: a long random string used to sign session cookies. Required in production.
- `STRIPE_SECRET_KEY`: Stripe secret key. The API computes the payment amount from the cart and checks the payment with Stripe before creating a ticket.
- `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`: GitHub login.
- `CLIENT_URL` / `LOCAL_URL`: allowed CORS origin.

Signing up always creates a regular user. To create an admin (or promote an existing account), run:

```zsh
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long password' npm run create-admin
```

`ADMIN_PASSWORD` is only needed when the account doesn't exist yet. Node 18 or newer is required.

## Deployed API 🌐

To access the deployed website of the Ecommerce API project, follow the steps below:

1. Enter the following URL in the address bar.

```zsh
https://ecommerce-api-production-c90c.up.railway.app/
```

You should be able to access and interact with the deployed Ecommerce API project through your web browser. If you encounter any issues or need further information, you can refer to the project's documentation or get in touch with the project maintainers.

## Enhanced Experience 🎨

By accessing the deployed website, you'll have the opportunity to explore products, view your cart, and proceed to the checkout page. For a complete and enhanced ecommerce experience featuring an improved user interface, simply enter the following URL into your browser's address bar. This will give access to the Ecommerce-Client for the Game Heaven Project built using Vite and Tailwind.

```zsh
https://boisterous-puffpuff-8fd0bc.netlify.app/
```

## Mobile First 📱

This project is designed to work effectively on mobile devices, ensuring that the majority of users can easily access and use the ecommerce platform.

If you are in a laptop and you wish to acces this functionality, follow the steps below:

1. Enter the following URL in the address bar.

```zsh
https://boisterous-puffpuff-8fd0bc.netlify.app/
```

2. Open the Developer Tools.

```zsh
command + option (MacOS)
```

3. Toggle device toolbar.

```zsh
command + shift + M (MacOS)
```

4. You should be able to see the website in the mobile developer mode.

<div align="center">
  <img width="200" hieght="500"  alt="Screenshot 2023-08-10 at 8 00 01 PM" src="https://github.com/Axeloooo/Ecommerce-API/assets/106788226/8b0001b8-35d1-4670-8092-8e4db650e99f">
</div>

## Documentation 📖

To access the full documentation of the project, follow the steps below:

1. Run the project in your local or deployed.

```zsh
npm run dev (local)
```

or

```zsh
https://ecommerce-api-production-c90c.up.railway.app (deployed)
```
   
2. Enter with the documentation url.

 ```zsh
 http://localhost:8080/api/docs (local)
 ```

or

```zsh
https://ecommerce-api-production-c90c.up.railway.app/api/docs (deployed)
```



