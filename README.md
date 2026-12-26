# Harsh Suthar | Data Engineer & Software Development Engineer

I’m a Bengaluru-based M.Sc. Data Science & Analytics student. I build data pipelines, backend APIs and web applications. This portfolio brings together 12 of my projects, from processing retail transactions to mapping disaster reports.

[Portfolio](https://harsh-081004.github.io/Portfolio_website/) · [GitHub](https://github.com/harsh-081004) · [LinkedIn](https://www.linkedin.com/in/harsh-suthar-797b4a259/) · [Email](mailto:harshsuthar608@gmail.com)

## Featured projects

Each featured project has an interactive 3D scene. Scroll through the gallery to see how the scene changes with the project.

| Project | What I built | Scene |
| --- | --- | --- |
| [Walmart retail pipeline](https://github.com/harsh-081004/Walmart_project_data_pipeline) | An incremental pipeline that processes about 30,000 retail records with PySpark, dbt and Airflow. | A warehouse with a moving conveyor |
| [Skyline Student Association](https://github.com/harsh-081004/Skyline_Student_Association) | A platform for event ticketing, QR check-in and club finances. | An illuminated campus |
| [AstroKites](https://github.com/harsh-081004/Astrovantage_17.6) | A weather explorer that uses NASA POWER observations to estimate local weather probabilities. | Earth with orbiting satellites |
| [Crisis intelligence](https://github.com/harsh-081004/disaster-analysis---Using-multiModel--) | A dashboard that uses language models to classify disaster reports by urgency, credibility and location. | A globe with radar pulses |

The weather patterns and alerts in the portfolio are simulations. Each linked repository contains the underlying project.

## Explore the site

- Hover over my name or tap it to scatter colorful particles.
- Drag a scene to rotate it. With the scene focused, use the left and right arrow keys to rotate, `+` and `-` to zoom, and `0` to reset.
- Filter the project index by data engineering, machine learning, web apps or live demos.
- Enable reduced motion in your system settings to limit animation.

## Run locally

The site uses HTML, CSS, JavaScript modules, Three.js and Canvas 2D. All required assets are bundled. No package installation or build step is needed.

Clone the repository and start a local server with Python 3.

```bash
git clone https://github.com/harsh-081004/Portfolio_website.git
cd Portfolio_website
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000) in your browser. Use a local server so the browser can load the JavaScript modules.

## Update the portfolio

| Files | Purpose |
| --- | --- |
| `index.html`, `style.css` | Page content, layout and responsive styles |
| `projects.js` | Project descriptions, categories, repository URLs and demo links |
| `gallery.js`, `models.js` | Project filters, details, scene rendering and interactions |
| `scene.js`, `motion.js`, `motion.css` | Portrait, particle trail, transitions and Bengaluru clock |

The first four entries in `projects.js` determine the featured projects. Keep their order aligned with the scenes in `models.js`.

## GitHub Pages

Keep `index.html` and the bundled assets at the repository root. In **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/(root)**, then save.

## Credits

The portfolio uses Three.js, Manrope and world-atlas coastline data. Their license notices are included in this repository.
