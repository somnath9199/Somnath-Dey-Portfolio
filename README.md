# Somnath Dey

This static portfolio uses HTML, CSS and JavaScript modules. It includes a canvas renderer for the processor, local fonts with licenses, and a one-page PDF résumé.

## Local preview

Open a terminal in the extracted folder and run the following command with Python 3 installed.

```
python -m http.server 8000 --directory dist
```

Open http://localhost:8000 in a browser. On Windows you can use py instead of python. Opening index.html directly from the file system can block browser modules.

## Editing

- Edit dist/index.html to change profile text, contact links and experience.
- Update the projects array in dist/portfolio.js to change the case studies.
- Edit dist/style.css for typography, theme colours and breakpoints.
- Edit dist/processor.js to customise materials, rotation and layer spacing.
- Replace dist/Somnath-Dey-Resume.pdf with your own PDF using the same filename.

## Hosting

Deploy the contents of dist to a static web host. No build step, external packages or API keys are required. Review the contact details and résumé before making the portfolio public.
