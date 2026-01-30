# Contributing to OSN EPG Application

Thank you for considering contributing to the OSN EPG Application! We welcome contributions from the community.

## How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:
- A clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Your environment (OS, Node.js version, PostgreSQL version)

### Suggesting Features

Feature requests are welcome! Please create an issue describing:
- The feature you'd like to see
- Why it would be useful
- Any implementation ideas

### Code Contributions

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the existing code style
   - Add comments for complex logic
   - Update documentation if needed

4. **Test your changes**
   - Ensure all existing tests pass
   - Add new tests for new features
   - Test manually in the browser

5. **Commit your changes**
   ```bash
   git commit -am 'Add some feature'
   ```

6. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create a Pull Request**

## Development Guidelines

### Code Style

- Use ES6+ features
- Use functional React components with hooks
- Use async/await for asynchronous operations
- Keep functions small and focused
- Use descriptive variable names

### Commit Messages

- Use clear, descriptive commit messages
- Start with a verb (Add, Fix, Update, Remove, etc.)
- Keep the first line under 72 characters

Examples:
- ✅ "Add search autocomplete feature"
- ✅ "Fix database connection timeout issue"
- ❌ "updates"
- ❌ "fix bug"

### Pull Request Guidelines

- Keep PRs focused on a single feature or fix
- Update documentation for user-facing changes
- Add tests for new functionality
- Ensure CI checks pass

## Project Structure

```
osn-epg-app/
├── server/              # Backend code
│   ├── db/             # Database configuration
│   ├── epg/            # EPG fetching logic
│   └── routes/         # API endpoints
├── src/                # Frontend code
│   └── components/     # React components
└── README.md           # Documentation
```

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage
```

## Questions?

Feel free to open an issue for any questions about contributing!
