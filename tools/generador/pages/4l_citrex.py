# Caso Citrex (2021): rebranding, manual de marca y sistema de etiquetas para una línea de productos químicos industriales.
# Contenido basado en el proyecto publicado en Behance (behance.net/gallery/117474691/Citrex-Rebranding), hecho con Hans Kohnenkamp.
# Composición editorial igual a Khronos y Sustentando (clases lab-* de css/inicio.css; proporciones de los pares en lab-pair-cx-*).
_cx = next(pr for pr in PROJECTS if pr['slug'] == 'citrex')
_cx_img = {im['src'].rsplit('/', 1)[1].rsplit('.', 1)[0]: im for im in _cx['images']}


def _cx_fig(key, lazy=True, mitad=False):
    # lab-img / lab-img-half le indican a build.py el ancho real para elegir el tamaño WebP adecuado
    im = _cx_img.get(key)
    if not im:
        return ''
    return f'\n      <figure class="lab-fig">{img_tag(im, "lab-img-half" if mitad else "lab-img", lazy=lazy)}</figure>'


def _cx_par(a, b, cls):
    """Dos imágenes lado a lado con la misma altura (en móvil, una bajo la otra). cls fija la proporción de las columnas."""
    return f'\n      <div class="lab-pair lab-pair-tp {cls}">' + _cx_fig(a, mitad=True) + _cx_fig(b, mitad=True) + '\n      </div>'


def _cx_fichas_envases():
    """Fichas técnicas a la izquierda y, a la derecha, el balde de 20 kg (PNG sin fondo) sobre líneas diagonales del verde
    de su etiqueta. Proporciones y fondo en css/inicio.css (lab-pair-cx-e)."""
    return ('\n      <div class="lab-pair lab-pair-tp lab-pair-cx-e">' + _cx_fig('07-fichas-tecnicas', mitad=True)
            + f'\n      <figure class="lab-fig lab-cx-envases">{img_tag(_cx_img["09-balde-vitatrex"], "lab-img-half")}</figure>\n      </div>')


def _cx_grilla_bidon():
    """Grilla de etiquetado (70 %) y, al lado, el bidón de 5 kg sobre un fondo de líneas diagonales como el de la credencial (30 %)."""
    bidon = _cx_img['08-bidon-anolex']
    return ('\n      <div class="lab-pair lab-pair-tp lab-pair-cx-c">' + _cx_fig('06-grilla-etiquetado', mitad=True)
            + f'\n      <figure class="lab-fig lab-cx-fondo">{img_tag(bidon, "lab-img-half")}</figure>\n      </div>')


def _cx_text(html):
    return f'\n      <div class="lab-text">{html}</div>'


_cx_chips = ''.join(f'<li>{t}</li>' for t in _cx['tags'])
_cx_body = f'''    <section class="lab-head" aria-labelledby="page-title">
      <div class="lab-wide">
        {case_ruta(_cx)}
        <h1 class="lab-title" id="page-title">Citrex</h1>
        <p class="lab-lead">Mejores prácticas, nuevos productos. Una identidad más clara y un sistema de etiquetas para que cada producto se reconozca a simple vista, también en bodega.</p>
        <div class="lab-meta lab-meta-tp">
          <dl class="lab-facts">
            <div><dt>Rol:</dt><dd>{_cx['role']}</dd></div>
            <div><dt>Empresa:</dt><dd>{_cx['client']}</dd></div>
            <div><dt>Equipo:</dt><dd>{_cx['team']}</dd></div>
          </dl>
          <div class="lab-meta-side">
            <ul class="case-chips" aria-label="Disciplinas">{_cx_chips}</ul>
          </div>
        </div>
      </div>
    </section>

    <article class="lab-case lab-wide" aria-label="Detalle del caso">''' + _cx_fig('03-construccion-logotipo', lazy=False) + _cx_text(
    # EDITAR: revisar el contexto del cliente y el desafío
    '<p>Citrex Chile desarrolla productos para la industria: desinfectantes, higiene personal, tratamiento de olores y aditivos alimenticios. '
    'Son productos técnicos, que se venden por su respaldo y su desempeño, y que llegan a plantas, campos y cocinas en bidones, baldes y tambores.</p>'
    '<p>A medida que la línea creció, la marca y las etiquetas no lograban transmitir ese respaldo ni ordenar una oferta cada vez más amplia. '
    'El rebranding buscó una identidad más clara y confiable, y un sistema capaz de sostener muchos productos distintos con una misma voz. '
    'También tenía un objetivo muy práctico: que cada producto se distinguiera a simple vista en bodega, entre envases que por fuera son casi iguales.</p>'
    ) + _cx_par('01-logotipo-aplicaciones', '04-formatos-logotipo', 'lab-pair-cx-a') + _cx_fichas_envases() + _cx_text(
    '<p>El centro del proyecto fue el sistema de etiquetas. Una misma grilla ordena la información en sectores: el nombre del producto y su categoría '
    'arriba, una franja de color que identifica la familia y, abajo, las indicaciones, el modo de uso y los datos técnicos y regulatorios.</p>'
    '<p>La grilla se adapta a cada formato, de bidones de 5 litros a tambores de 220, y el color separa las cuatro familias: aseo y desinfección, '
    'higiene y cuidado personal, tratamiento de olores y aditivos alimenticios.</p>'
    '<p>Así, en una bodega llena de bidones y tambores azules, el nombre grande y la franja de color permiten reconocer cada producto desde lejos, '
    'encontrarlo rápido y reducir el riesgo de confundir uno con otro.</p>'
    ) + _cx_fig('11-linea-aseo-desinfeccion') + _cx_grilla_bidon() + '''
    </article>
'''

_cx_desc = 'Caso de estudio: rebranding de Citrex Chile, productos químicos industriales. Identidad, manual de marca y sistema de etiquetas para su línea.'
page('proyectos/citrex.html', 'Citrex: rebranding y etiquetas para productos industriales · Luis Vicencio',
     _cx_desc, current='proyectos', ogtype='article', contact=False, html_class='motion inicio caso', extra_css=['css/inicio.css'],
     **case_seo(_cx, _cx_desc), body=_cx_body + case_nav(_cx))
