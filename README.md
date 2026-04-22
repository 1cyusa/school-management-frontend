# School Management System

A modern school management system with automatic server restart for development.

## Features

- **Auto-restart server**: Uses nodemon for automatic server restart on file changes
- **Modern UI**: Black/white theme with professional design
- **Responsive**: Works on all device sizes
- **Real-time CSS**: Tailwind CSS with auto-compilation

## Development Setup

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server with auto-restart:
```bash
npm run dev
```

This will:
- Start the server on `http://localhost:3001`
- Automatically restart when you change:
  - `server.js`
  - Any JS files in `public/js/`
  - Any HTML files in `public/pages/`

### Production

For production deployment:
```bash
npm start
```

### CSS Development

To watch and compile Tailwind CSS changes:
```bash
npm run build:css
```

### Available Scripts

- `npm run dev` - Start development server with auto-restart
- `npm start` - Start production server
- `npm run build:css` - Watch and compile CSS changes
- `npm test` - Run tests (not implemented yet)

## Project Structure

```
├── server.js              # Express server
├── package.json           # Dependencies and scripts
├── nodemon.json           # Nodemon configuration
├── public/                # Static files
│   ├── css/              # Compiled CSS
│   ├── js/               # Client-side JavaScript
│   └── pages/            # HTML pages
└── src/                  # Source files
    └── input.css         # Tailwind CSS input
```

## API Endpoints

- `POST /api/auth/login` - User authentication
- `POST /api/auth/register` - User registration
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/users` - User management

## Contributing

1. Make changes to files
2. Server will automatically restart
3. Test your changes
4. Commit and push

## License

ISC