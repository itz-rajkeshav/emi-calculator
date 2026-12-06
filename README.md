# Loan EMI Calculator

A small React component that calculates the monthly EMI and total interest for a loan.

**Live demo:** https://itz-rajkeshav.github.io/emi-calculator/

## Features

- Inputs for loan amount (₹), annual interest rate (%) and tenure (in years or months)
- Input validation with clear messages, shown as soon as a field is edited:
  - amount between ₹1,000 and ₹10 crore
  - interest rate between 0% and 50% (0% supported for interest-free loans)
  - tenure between 1 month and 40 years, in whole months
- Outputs: monthly EMI, total interest, total payable, and a principal vs interest bar
- Results update live as you type; accessible labels, `aria-invalid` and a polite live region for results

## How the EMI is calculated

Reducing-balance formula used by Indian banks:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
P = principal, r = annual rate / 12 / 100, n = tenure in months
```

If the rate is 0%, EMI = P / n. Total interest = EMI × n − P.

## Structure

```
src/
  emi.js            pure logic: validate() and calculateEmi(), no React
  emi.test.js       unit tests for the formula and validation (Vitest)
  EmiCalculator.jsx the component (state, touched-field errors, results)
  styles.css
```

Keeping the maths and validation in plain functions makes them easy to test and reuse (for example on a backend API) independently of the UI.

## Run locally

```bash
npm install
npm run dev     # start the dev server
npm test        # run unit tests
npm run build   # production build
```

Deployed to GitHub Pages by the workflow in `.github/workflows/deploy.yml` (runs tests, builds, publishes `dist/`).
