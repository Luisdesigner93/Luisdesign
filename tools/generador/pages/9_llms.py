# llms.txt: resumen del sitio en Markdown para modelos de lenguaje y buscadores con IA (formato de llmstxt.org).
# Se genera al final, con los datos de servicios, proyectos y artículos que ya cargaron los otros scripts.
import re as _re


def _limpio(texto):
    return _re.sub(r'\s+', ' ', _re.sub(r'<[^>]+>', '', texto)).strip()


_llms_proyectos = [pr for pr in PROJECTS if pr.get('en_portafolio', True) and (ROOT / 'proyectos' / f"{pr['slug']}.html").exists()]

_llms = f"""# Luis Vicencio · Diseño de marcas y productos digitales

> {IDENTIDAD} Trabaja con pymes, startups y equipos en Chile: estrategia e identidad de marca, diseño web, UX/UI y Product Owner externo.

- Sitio: {SITE}
- Contacto: {EMAIL} · WhatsApp {TELEFONO}
- Perfiles: {' · '.join(PERFILES)}
- Idiomas: español (principal) e inglés ({SITE}en/)

## Servicios

""" + ''.join(f"- [{t}]({SITE}#{_ancla_servicio(t)}): {_limpio(d)} Incluye: {', '.join(c)}.\n" for t, d, c in SERVICIOS) + """
## Proyectos

""" + ''.join(f"- [{pr['title']}]({SITE}proyectos/{pr['slug']}): {pr['kind']}, {pr['year']}. {_limpio(pr['summary'])}\n" for pr in _llms_proyectos) + """
## Artículos

""" + ''.join(f"- [{a['titulo']}]({SITE}noticias/{s}): {_limpio(_DESC_SEO.get((s, 'es'), a['bajada']))}\n" for s, a in _ARTICULOS['es'].items()) + f"""
## Sobre Luis

- [Sobre mí]({SITE}sobre-mi): trayectoria, forma de trabajo y experiencia como diseñador y Product Owner.
- [Proyectos]({SITE}proyectos/): todos los casos de branding, web y producto digital.
- [Blog]({SITE}blog): ideas sobre marca, producto digital, Scrum y la Ley 21.719.

## Optional

- [Services (English)]({SITE}en/)
- [Home (English)]({SITE}en/inicio)
- [About me (English)]({SITE}en/sobre-mi)
- [Blog (English)]({SITE}en/blog)
- [Política de privacidad]({SITE}privacidad)
"""

(ROOT / 'llms.txt').write_text(_llms, encoding='utf-8')
print('ok llms.txt')
