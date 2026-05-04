# README.md - Travel Budget Tracker

## Overview
A complete web application for travelers to track expenses, manage budgets per trip, and receive smart spending insights. Built with Node.js, Express, MongoDB, and vanilla HTML/CSS/JS.

## Features
- **User Authentication**: Register/Login with JWT and bcrypt password hashing
- **Trip Management**: Create, view, and delete trips with destination, budget, and duration
- **Expense Tracking**: Add, edit, and delete expenses categorized as Food, Transport, Hotel, or Others
- **Budget Analytics**: Real-time remaining budget calculation and warning when spending exceeds 80%
- **Smart Insights**: Identifies highest spending category and provides actionable recommendations

## Tech Stack
- Backend: Node.js + Express.js
- Database: MongoDB with Mongoose ODM
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Authentication: JWT (JSON Web Tokens)
- Password Hashing: bcrypt

## Prerequisites
- Node.js (v14 or higher)
- MongoDB installed locally or MongoDB Atlas account
- npm or yarn package manager

## Installation & Setup

### 1. Clone/Download the project
Extract the project files to a folder named `travel-budget-tracker`

### 2. Install dependencies
```bash
cd travel-budget-tracker
npm install