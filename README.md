# CarAuctions Frontend

This Angular application provides a responsive car auction platform built with Angular, Angular Material, and Tailwind CSS.

## Features

- **Responsive Design**: Fully responsive UI using Tailwind CSS
- **Car Listings**: Browse and view detailed car information
- **Auctions**: Create and participate in car auctions
- **User Authentication**: Login and registration system
- **Bidding System**: Real-time bidding on auctions
- **Material Design**: Angular Material components for consistent UI

## Technologies Used

- **Angular 21**: Modern web framework
- **Tailwind CSS v4**: Utility-first CSS framework for responsive design
- **Angular Material**: Material Design components
- **TypeScript**: Strongly typed programming language

## Development Server

To start a local development server, run:

```bash
npm start
# or
ng serve
```

The application will be available at `http://localhost:4200/` (or another port if 4200 is busy).

## Building

To build the project for production:

```bash
ng build
```

The build artifacts will be stored in the `dist/` directory.

## Styling

This project uses Tailwind CSS v4 for styling. The configuration is set up in `tailwind.config.js` and styles are imported in `src/styles.css`.

## Responsive Design

The application is fully responsive and optimized for:
- Mobile devices (320px and up)
- Tablets (768px and up)
- Desktops (1024px and up)
- Large screens (1280px and up)

## Testing

### Unit Tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner:

```bash
ng test
```

### End-to-End Tests

For end-to-end (e2e) testing:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
