# Front matter variable reference

This document defines the front matter variables used and planned across templates and content files.

---

## Global (`_data/site.json`)

| Variable           | Description                                    |
| ------------------ | ---------------------------------------------- |
| `site.title`       | Site name, used in the `<title>` tag           |
| `site.author`      | Author name, used in OG `site_name`            |
| `site.base_url`    | Canonical base URL                             |
| `site.description` | Default meta description                       |
| `site.image`       | Default OG image URL                           |

---

## Page-level (`entry`)

```yaml
entry:
  title: "Short title"        # <title> tag and card name (~50 chars)
  long_title: "Long title"    # <h1> on the page
  description: "SEO text"     # meta description (~155 chars)
  lead: "Intro text"          # hero section copy
  summary: "Card text"        # project card on the homepage
```

---

## Skill boxes (`entry.skills`) – implemented, CSS in progress

```yaml
entry:
  skills:
    - name: Docker
      level: intermediate
      description: Multi-stage build, private registry
      icon: docker.svg       # optional, reserved for future use
```

---

## Technologies (`technologies`) – currently a simple list, extended structure planned

Current form (working):
```yaml
technologies: [Docker, Jenkins, Vagrant]
```

Planned extension – similar structure to skill boxes:
```yaml
technologies:
  - name: Docker
    description: Containerization, multi-stage build
    icon: docker.svg
```

---

## Links (`links`) – structure defined, implementation planned

```yaml
links:
  - label: GitHub repository
    url: https://github.com/...
    icon: bi-github
  - label: Live demo
    url: https://...
    icon: bi-box-arrow-up-right
```

---

## Attachments (`attachments`) – structure defined, implementation planned

```yaml
attachments:
  - label: Architecture diagram
    url: /assets/docs/architecture.pdf
    type: pdf
```
