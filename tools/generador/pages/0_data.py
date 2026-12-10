# cats: categorías del filtro de Proyectos ('marcas', 'producto'); landing: a qué landing lleva el botón final del caso.
# Orden de aparición (por relevancia; Khronos al final por ser propuesta). status: estado del proyecto en la ficha.
# images: (archivo, ancho, alto, alt, leyenda, encajar). encajar=True muestra la imagen completa (envases, piezas recortadas).
def img(slug, name, w, h, alt, caption, fit=False):
    return dict(src=f'img/proyectos/{slug}/{name}', w=w, h=h, alt=alt, caption=caption, fit=fit)

PROJECTS = [
    dict(slug='fuchi-chao', cats=['marcas'], landing='marcas', title='Fuchi Chao', mark='Fc', kind='Productos para mascotas · Naming, identidad y estrategia', year='2021 y 2023', featured=True,
         summary='De una fórmula industrial a una marca que los petlovers hacen suya. Naming, identidad y etiquetas en 2021; estrategia de marca en 2023. Hoy está en tiendas veterinarias, plataformas en línea y exposiciones de mascotas.',
         tags=['Estrategia', 'Naming', 'Identidad', 'Packaging'], role='Naming, identidad, etiquetas y estrategia de marca', client='Citrex', status='Marca en el mercado',
         images=[img('fuchi-chao', '01-linea-productos.jpg', 1397, 1400, 'Detergente, eliminador de olores y jabón anti olores Fuchi Chao sobre fondo rosado.', 'Línea de productos.'),
                 img('fuchi-chao', '04-construccion-logotipo.jpg', 2000, 896, 'Construcción del logotipo de Fuchi Chao en tres versiones con su área de resguardo.', 'Construcción del logotipo.'),
                 img('fuchi-chao', '02-redes-sociales.jpg', 2000, 1132, 'Tres teléfonos con el perfil y publicaciones de Instagram de Fuchi Chao.', 'Redes sociales.'),
                 img('fuchi-chao', '03-etiqueta-jabon.jpg', 2000, 1128, 'Envase del jabón anti olores Fuchi Chao junto a su etiqueta extendida con medidas.', 'Etiqueta del jabón anti olores.')]),
    dict(slug='bytequest', cats=['producto'], landing='producto', title='Bytequest', mark='Bq', kind='Marca y producto · Soluciones con IA', year='2025 – 2026', featured=True, en_portafolio=False,
         summary='Marca y producto con un mismo criterio: la identidad de Bytequest y tres productos de IA para organizaciones con procesos complejos.',
         tags=['Identidad', 'Gestión de producto'], role='Líder de Innovación y Productos (Brand Manager y Product Owner)', client='Bytequest SpA', status='Prototipos y plataforma en pruebas',
         placeholders=('Marca de Bytequest.', 'Pantallas de Legisnova.'), images=[]),
    dict(slug='lab502', cats=['marcas'], landing='marcas', title='LAB*502', mark='L*', kind='Laboratorio fotográfico · Estrategia e identidad', year='2023', featured=True,
         summary='De una tienda de insumos a un laboratorio creativo con propósito: una marca que le dio al norte una forma de mirarse.',
         tags=['Estrategia', 'Identidad', 'Redes'], role='Estrategia, experiencia de marca, líneas de negocio, identidad y plantillas para redes', client='LAB*502 (antes Taller 502), Iquique', status='Marca en uso',
         # Imágenes del caso rediseñado (Figma «Portfolio», frame LAB502). Orden de aparición en la página.
         images=[img('lab502', '01-portada.webp', 1811, 711, 'Logotipo de LAB*502 en blanco sobre un fondo azul eléctrico con destellos de luz.', 'Portada.'),
                 img('lab502', '02-collage.webp', 1811, 1026, 'Collage con el número 502 en azul, una fotógrafa tras su cámara y destellos de color arcoíris.', 'Lenguaje visual.'),
                 img('lab502', '03-logotipos.webp', 1811, 630, 'Versiones del logotipo de LAB*502 sobre fondos azul, amarillo, magenta y turquesa.', 'Logotipo y colores.'),
                 img('lab502', '04-estrategia.webp', 1811, 1051, 'Láminas de la estrategia de marca: valores, la luz del desierto, nuestra tribu, eje conceptual y dirección de expresión.', 'Estrategia de marca.'),
                 img('lab502', '05-reticula.webp', 1811, 1046, 'Retícula editorial de LAB*502 con titulares en mayúsculas, texto de ejemplo y el lema «Luz, arte y norte».', 'Retícula editorial.'),
                 img('lab502', '06-servicios.webp', 1149, 662, 'Lámina de soluciones y servicios con las cuatro líneas de negocio: fotografía de eventos, experiencias análogas, studio fotográfico y Editorial 502.', 'Soluciones y servicios.'),
                 img('lab502', '07-isotipo.webp', 1080, 1080, 'Isotipo LAB 502 en blanco sobre un fondo azul con textura de película y un destello magenta.', 'Isotipo sobre textura.'),
                 img('lab502', '08-foto.webp', 1080, 1080, 'Fotografía análoga de una persona con globos a contraluz, con el logotipo de LAB*502 y el lema «Luz, arte y norte».', 'Dirección creativa.'),
                 img('lab502', '09-reduccion.webp', 1811, 1051, 'Reducción del isotipo 502 en distintos tamaños sobre fondo azul.', 'Reducción del isotipo.'),
                 img('lab502', '10-arquitectura.webp', 1811, 1023, 'Arquitectura de marca de LAB*502 con su logotipo principal e imagotipos secundarios.', 'Arquitectura de marca.'),
                 img('lab502', '11-logo-horizontal.webp', 1025, 295, 'Logotipo horizontal LAB.QUINIENTOS*DOS sobre fondo turquesa.', 'Logotipo horizontal.'),
                 img('lab502', '12-historias.webp', 1811, 1013, 'Historias de Instagram de LAB*502: descentralizar el arte, turismo fotográfico, foto nortina y los ejes artísticos del norte.', 'Historias para redes.'),
                 img('lab502', '13-publicaciones.webp', 1799, 580, 'Cuatro publicaciones de Instagram de LAB*502 sobre fotografía de eventos, el legado visual del norte y experiencias análogas.', 'Publicaciones para redes.'),
                 img('lab502', '14-turismo.webp', 1920, 1080, 'Afiche de turismo fotográfico en Iquique colgado de un cordel, con la frase «¿Quieres disfrutar del turismo y la fotografía análoga al mismo tiempo?».', 'Turismo fotográfico.'),
                 img('lab502', '15-sitio-web.webp', 1811, 1078, 'Sitio web de LAB*502 en un computador portátil junto a una grilla de fotografías.', 'Sitio web.'),
                 img('lab502', '16-talleres.webp', 1811, 1092, 'Personas en un taller de LAB*502 alrededor de una mesa, con el isotipo 502 en la esquina.', 'Talleres y comunidad.')]),
    dict(slug='bowraps', cats=['marcas'], landing='marcas', title='Bowraps', mark='Bw', kind='Comida saludable · Naming e identidad visual', year='2022', featured=False,
         summary='Naming e identidad visual para una marca de wraps y bowls frescos, hoy en funcionamiento en Viña del Mar.',
         tags=['Naming', 'Identidad'], role='Naming, logotipo, identidad visual y aplicaciones, en colaboración con Claudio Almeyda Godoy', client='Bowraps', status='Marca en uso',
         images=[img('bowraps', '13-letrero.webp', 1600, 1599, 'Letrero circular de Bowraps con el isotipo en verde lima sobre fondo verde oscuro.', 'Letrero del local.'),
                 img('bowraps', '01-uniformes.webp', 1600, 900, 'Mockups de uniformes, delantal y gorras con el logotipo de Bowraps en verde lima.', 'Uniformes y accesorios.'),
                 img('bowraps', '02-logotipo.webp', 1600, 900, 'Logotipo horizontal de Bowraps con el eslogan Fresh wraps & bowls sobre fondo claro.', 'Logotipo.'),
                 img('bowraps', '03-construccion-logotipo.webp', 1600, 958, 'Construcción del logotipo de Bowraps sobre una retícula de medidas.', 'Construcción del logotipo.'),
                 img('bowraps', '04-sistema-identidad.webp', 1600, 2171, 'Piezas de la identidad de Bowraps: naming, imagotipo, uso del color y aplicaciones.', 'Sistema de identidad.'),
                 img('bowraps', '05-aplicaciones-local.webp', 1600, 1114, 'Aplicaciones de Bowraps en su local y en sus piezas gráficas.', 'Aplicaciones en el local.'),
                 img('bowraps', '06-campana-team.webp', 1600, 900, 'Pieza gráfica de Bowraps con la pregunta «¿y tú qué team eliges?» y los hashtags #teamwraps y #teambowls.', 'Campaña #teamwraps y #teambowls.'),
                 img('bowraps', '07-menu-stickers.webp', 1600, 796, 'Piezas de Bowraps: menú con código QR, stickers y etiquetas con el eslogan «team wraps o team bowls?».', 'Menú y stickers.'),
                 img('bowraps', '08-menu-bowls.webp', 1600, 901, 'Menú de Bowraps con bowls de vegan, falafel y atún, con sus precios.', 'Menú de bowls.'),
                 img('bowraps', '09-ingredientes.webp', 1600, 447, 'Fotografías de verduras frescas usadas en la línea gráfica de Bowraps.', 'Ingredientes frescos.'),
                 img('bowraps', '10-menus-digitales.webp', 1600, 1555, 'Menús digitales de Bowraps para teléfono: wraps, bowls, agregados y arma tu personalizado.', 'Menús digitales.'),
                 img('bowraps', '11-pantallas-local.webp', 1600, 1694, 'Pantallas del local de Bowraps con el menú de wraps y de agregados.', 'Pantallas del local.'),
                 img('bowraps', '12-fachada.webp', 1600, 1712, 'Fachada de Bowraps con el nombre en letras blancas sobre fondo verde.', 'Fachada del local.')]),
    dict(slug='sustentando', cats=['marcas'], landing='marcas', title='Sustentando', mark='Su', kind='Consultoría en calidad · Branding y web', year='2022 – 2026', featured=True,
         summary='Desde 2022 acompaño a Sustentando como aliado estratégico. Partimos por entender sus necesidades y fuimos escalando el servicio hasta consolidar una comunicación que eleva el valor percibido de su trabajo.',
         tags=['Identidad', 'Web', 'Comunicación'], role='Identidad, web, comunicación B2B y diseño gráfico', client='Sustentando', status='Aliado desde 2022',
         # Imágenes del frame «Sustentando» de Figma («Portfolio») y piezas entregadas por Luis; el orden en la página lo fija 4f_sustentando.py.
         images=[img('sustentando', '07-stand.jpg', 1819, 1020, 'Stand de Sustentando para Inofood 2026: paneles en azul petróleo con fotografías de la industria alimentaria, los servicios de la consultora, códigos QR y un mesón naranja con el logotipo.', 'Stand para Inofood 2026.'),
                 img('sustentando', '09-otec.jpg', 1819, 1046, 'Carpeta de Sustentando OTEC sobre fondo naranja y credencial con cordón de la marca para el gerente técnico.', 'Carpeta OTEC y credencial.'),
                 img('sustentando', '11-blog-linkedin.jpg', 2000, 1157, 'Artículo del blog de Sustentando sobre el IFS Focus Day 2023 junto a una publicación en LinkedIn del curso de auditores internos de calidad.', 'Blog y publicación en LinkedIn.'),
                 img('sustentando', '10-web-monitor.jpg', 2000, 1194, 'Sitio web de Sustentando en un monitor: «Calidad e inocuidad para la industria de alimentos», sobre una foto de carnes, junto a una mano con guante que manipula un filete de salmón con pinzas.', 'Sitio web en escritorio.'),
                 img('sustentando', '13-sello.jpg', 1808, 1816, 'Sello circular de Sustentando con el isotipo al centro y el texto «Ingeniería, calidad, prevención».', 'Sello de la marca.'),
                 img('sustentando', '14-paleta.jpg', 1808, 1828, 'Paleta de colores de Sustentando: azul petróleo principal, naranja, un azul petróleo más claro, blanco y gris claro.', 'Paleta de colores.'),
                 img('sustentando', '15-curso-haccp.jpg', 1808, 1816, 'Publicación del calendario de cursos de mayo 2024 de Sustentando: curso «HACCP modelo Sernapesca», con relator, fecha, modalidad presencial y tópicos.', 'Publicación de curso para LinkedIn.'),
                 img('sustentando', '12-llaveros.jpg', 2000, 1467, 'Cinco llaveros circulares de Sustentando en azul petróleo, naranja y blanco, con el isotipo y la frase «Más cultura, más calidad».', 'Llaveros «Más cultura, más calidad».'),
                 img('sustentando', '01-piezas-servicios.jpg', 1600, 899, 'Piezas de Sustentando con los servicios de implementación, cursos, gestión de proveedores y proyectos de cultura y calidad.', 'Sistema de piezas para los servicios de Sustentando.'),
                 img('sustentando', '02-identidad-movil.jpg', 1200, 1200, 'Logotipo de Sustentando sobre piezas gráficas y el sitio web en un teléfono.', 'Identidad y sitio web en móvil.'),
                 img('sustentando', '05-piezas-otec.png', 800, 575, 'Llaveros, carpeta y piezas impresas de Sustentando OTEC.', 'Aplicaciones de marca para Sustentando OTEC.', True),
                 img('sustentando', '04-articulo-web.jpg', 1600, 899, 'Página de artículo del sitio web de Sustentando.', 'Página de artículo del sitio web.'),
                 img('sustentando', '03-plantillas-redes.jpg', 1600, 899, 'Plantillas de redes sociales de Sustentando organizadas por nivel de comunicación.', 'Plantillas de redes sociales por nivel de comunicación.'),
                 img('sustentando', '06-publicacion-linkedin.jpg', 1000, 939, 'Publicación de Sustentando en LinkedIn sobre un curso de auditores internos de calidad.', 'Publicación para LinkedIn.')]),
    dict(slug='yomecontrolo', cats=['producto'], landing='producto', title='Yomecontrolo', mark='Ym', kind='Salud preventiva · Marca y UX/UI', year='2023 – 2024', featured=True,
         summary='Estrategia, experiencia y expresión de marca para Yomecontrolo, una startup chilena de salud preventiva. Una marca que deja atrás la carga negativa de ir al médico y acompaña a las personas a cuidar su salud mucho antes de que llegue la enfermedad.',
         tags=['Estrategia', 'Identidad', 'UX/UI'], role='Estrategia de marca, identidad y UX/UI', client='Yomecontrolo', status='Marca en uso · MVP no implementado', card='11-indicadores.png',
         # Imágenes del caso rediseñado (Figma «Portfolio», frame YMC), en el orden en que aparecen en la página.
         # En la carpeta quedan sin usarse: 05.jpg a 08.jpg (versión anterior del caso) y desafio.png (ya no está en el diseño).
         images=[img('yomecontrolo', '01-logo.png', 1808, 851, 'Logotipo de Yo me controlo: un isotipo de figuras superpuestas con una cruz y el nombre en violeta.', 'Logotipo.'),
                 img('yomecontrolo', '02-portada.png', 1672, 941, 'Portátil con la campaña «¿Ya calculaste la edad de tu corazón?» de Yomecontrolo junto a la tarjeta de resultado: un corazón de 55 años en una persona de 38, con riesgo extremo.', 'La edad del corazón.'),
                 img('yomecontrolo', '03-proceso.png', 1808, 959, 'Lámina «01 · Proceso y planificación: un proceso que conecta negocio, marca y producto», con la línea de tiempo de etapas desde el research mixto hasta la colaboración con la implementación.', 'Proceso y planificación.'),
                 img('yomecontrolo', '04-pulmones.png', 877, 929, 'Ilustración de unos pulmones bajo una lupa en degradados celeste y violeta.', 'Ilustración: pulmones.'),
                 img('yomecontrolo', '05-objetivo.png', 931, 929, 'Lámina «02 · El objetivo: transformar la manera en que las personas se relacionan con su salud e impulsar una cultura de prevención».', 'El objetivo.'),
                 img('yomecontrolo', '06-research.png', 1808, 1890, 'Láminas «03 · El desafío: hay 11 millones de chilenos con enfermedades crónicas y más de la mitad no lo sabe» y «04 · Research», con los resultados del sondeo: 85 % considera cuidarse, 50 % controla su salud preventivamente y 60 % ha dejado cadenas de atención abiertas.', 'El desafío y el research.'),
                 img('yomecontrolo', '07-stylescapes.png', 1808, 1200, 'Lámina «05 · Visión creativa: stylescapes, referencias para la identidad visual», con un collage de referencias de marcas digitales.', 'Visión creativa.'),
                 img('yomecontrolo', '08-arquitectura.svg', 1808, 1200, 'Lámina «06 · Arquitectura de marca»: construcción del isotipo, imagotipo sobre su retícula y variables de la marca.', 'Arquitectura de marca.'),
                 img('yomecontrolo', '09-paleta.png', 1808, 1200, 'Paleta de colores de Yomecontrolo: white, menta soft, menta y cyan médico, más lavanda, violeta, deep blue y dark púrpura.', 'Paleta de colores.'),
                 img('yomecontrolo', '10-telefono-inicio.png', 1139, 1046, 'Ícono de Yomecontrolo en la pantalla de inicio de un teléfono.', 'Acceso directo en el teléfono.'),
                 img('yomecontrolo', '11-indicadores.png', 669, 1046, 'Teléfono con la pantalla «Controla tus indicadores de salud» de la web app de Yomecontrolo.', 'Web app: indicadores de salud.'),
                 img('yomecontrolo', '12-ilustraciones.png', 687, 832, 'Ilustraciones de Yomecontrolo en degradados celeste y violeta: una botella y una manzana, una ampolleta, una cabeza y bebidas.', 'Ilustraciones.'),
                 img('yomecontrolo', '13-telefono-test.png', 1110, 832, 'Teléfono con el correo de resultados del test de riesgo de diabetes de Yomecontrolo.', 'Resultados del test de riesgo.'),
                 img('yomecontrolo', '14-iconos.png', 1808, 851, 'Sistema de íconos de Yomecontrolo en celeste, con un ícono principal de un torso con corazón sobre su retícula.', 'Sistema de íconos.'),
                 img('yomecontrolo', '15-publicaciones.png', 1811, 1013, 'Publicaciones de Instagram de Yomecontrolo sobre riesgo cardiovascular y hábitos saludables.', 'Publicaciones para redes.'),
                 img('yomecontrolo', '16-portatil.png', 1805, 1354, 'Portátil con el recomendador de exámenes de la web app de Yomecontrolo y la orden médica.', 'Web app: recomendador de exámenes.'),
                 img('yomecontrolo', '17-letrero.png', 1808, 1046, 'Letrero en la calle con la campaña «Descubre los pasos para cuidar tu bienestar en yomecontrolo.cl».', 'Vía pública.'),
                 img('yomecontrolo', '18-credencial.png', 904, 908, 'Credencial del equipo de Yomecontrolo con cordón turquesa.', 'Credencial.'),
                 img('yomecontrolo', '19-ciclista.png', 900, 908, 'Mujer sonriente con casco de bicicleta sobre un fondo celeste con cruces de la marca.', 'Fotografía de marca.'),
                 img('yomecontrolo', '20-historias.png', 1811, 1013, 'Historias de Instagram de Yomecontrolo: edad del corazón, control de tiroides y el mes del corazón.', 'Historias para redes.')]),
    dict(slug='temporis-pro', cats=['producto', 'marcas'], landing='producto', title='Temporis Pro', mark='Tp', kind='Plataforma industrial B2B · Marca y producto', year='2026', featured=True,
         summary='De datos dispersos a una operación conectada: la marca y la definición de producto de Temporis Pro, una plataforma que unificó dos soluciones industriales en una sola oferta.',
         tags=['Estrategia', 'Identidad', 'UX/UI', 'Gestión de producto'], role='Encargado de Marca y Producto', client='Bytequest', status='Proyecto detenido durante el desarrollo', card='13-web-monitor.jpg',
         # Imágenes del caso (Figma «Portfolio», frame Temporis Pro), en el orden en que aparecen en la página.
         images=[img('temporis-pro', '01-portada.jpg', 1808, 739, 'Logotipo de Temporis Pro en blanco sobre una nave industrial teñida de naranja, con un operario y una grúa horquilla.', 'Portada.'),
                 img('temporis-pro', '02-mapa.png', 1808, 1161, 'Mapa de funcionalidades de Temporis Pro: configuración de la empresa, DCS y fabricación, con sus módulos de turnos, recursos, indicadores, seguimiento de acciones y catálogo de productos.', 'Mapa de funcionalidades.'),
                 img('temporis-pro', '03-wireframes.png', 1920, 1393, 'Wireframes de la plataforma: configuración de turnos, ficha de una máquina con sus sensores, estructura de plantas y órdenes de fabricación.', 'Wireframes de la plataforma.'),
                 img('temporis-pro', '04-logo-construccion.png', 1808, 1117, 'Construcción del logotipo de Temporis Pro sobre su retícula, con las medidas del área de resguardo.', 'Construcción del logotipo.'),
                 img('temporis-pro', '05-web-plataforma.jpg', 1808, 1808, 'Portátil con el sitio de Temporis Pro: «Una sola plataforma que conecta cada fuente de datos de tu operación», con los módulos multi-tenant, planificación, detenciones, conductor, indicadores e inteligencia.', 'Sitio web: la plataforma.'),
                 img('temporis-pro', '06-tarjetas.jpg', 862, 1098, 'Tarjetas de presentación de Temporis Pro en naranja y crema, con el lema «Trazabilidad y excelencia» y un código QR.', 'Tarjetas de presentación.'),
                 img('temporis-pro', '07-lanyard.png', 926, 1098, 'Cordones de credencial de Temporis Pro en naranja y café con la frase «La operación como un sistema vivo».', 'Cordón de credencial.'),
                 img('temporis-pro', '08-paleta.png', 1808, 1117, 'Paleta de colores de Temporis Pro sobre metal cepillado: crema, verde agua, naranja y café oscuro, con degradados entre ellos.', 'Paleta de colores.'),
                 img('temporis-pro', '09-tipografia.png', 1808, 1117, 'Sistema tipográfico de Temporis Pro: Mortend Bold para títulos y Byotone Light y Regular para subtítulos, párrafos y botones.', 'Tipografía.'),
                 img('temporis-pro', '10-login.jpg', 894, 1117, 'Pantalla de inicio de sesión de Temporis Pro con el mensaje «Descubre qué está pasando y dónde».', 'Inicio de sesión.'),
                 img('temporis-pro', '11-logotipos.png', 888, 1117, 'Versiones del logotipo de Temporis Pro sobre fondos crema, café, negro y naranja.', 'Versiones del logotipo.'),
                 img('temporis-pro', '12-portatil.jpg', 1336, 1002, 'Portátil sobre un puf naranja con la lámina «Podemos consolidar más de 6 años de datos históricos para análisis y entrenamiento».', 'Consolidación de datos históricos.'),
                 img('temporis-pro', '13-web-monitor.jpg', 894, 830, 'Monitor con el sitio de Temporis Pro: «Los datos de producción existen. Pero están dispersos, aislados y no se comunican entre sí».', 'Sitio web: el problema.'),
                 img('temporis-pro', '14-tablet.jpg', 894, 830, 'Tablet con la estructura organizacional de Temporis Pro y una planta marcada en alerta por una parada no programada.', 'Estructura organizacional.'),
                 img('temporis-pro', '15-monitor.jpg', 1796, 1041, 'Dos personas frente a un monitor con el panel de estado de planta de Temporis Pro: OEE por turno, producción, detenciones y recomendaciones de IA.', 'Panel de estado de planta.')]),
    dict(slug='auditorweb', cats=['producto'], landing='producto', title='AuditorWeb 21.719', mark=None, kind='Producto digital', year='2026', featured=True, en_portafolio=False,
         summary='Auditor automatizado que revisa 30 controles de cumplimiento de la Ley de Protección de Datos Personales y entrega un plan de acción priorizado.',
         tags=['UX/UI', 'Gestión de producto'], images=[], role='Producto, UX/UI y desarrollo asistido con IA', client='Producto propio'),
    dict(slug='uvenergy', cats=['marcas'], landing='marcas', title='Uvenergy', mark='UV', kind='Energía solar y eólica · Identidad y web', year='2023 y 2025', featured=False, en_portafolio=False,  # PAUSADO
         summary='Una marca que acompañó a Uvenergy desde su lanzamiento hasta su consolidación en la ingeniería de energías renovables.',
         tags=['Identidad', 'Web'], role='Identidad de marca, presentación comercial, sitio web con blog y rediseño', client='Uvenergy', status='Marca en uso',
         # EDITAR: imágenes de la identidad, la presentación y las dos versiones del sitio
         images=[img('uvenergy', '01.jpg', 1600, 899, 'Página de artículo del sitio web de Uvenergy sobre el mantenimiento de plantas fotovoltaicas.', 'Página de artículo del sitio web.')]),
    dict(slug='botes-salvavidas', cats=['marcas'], landing='marcas', title='Botes Salvavidas de Valparaíso', mark='BS', kind='Comunicación · Web y redes', year='2023 y 2025', featured=False,
         summary='Una estrategia de comunicación para que Valparaíso reconozca la labor de rescate que los Botes Salvavidas cumplen cada día.',
         tags=['Web', 'Redes', 'Comunicación'], role='Estrategia de comunicación, sitio web, redes sociales y logo del centenario', client='Botes Salvavidas de Valparaíso',
         images=[img('botes-salvavidas', '04-redes-sociales.webp', 1600, 1230, 'Mockup de Instagram de Botes Salvavidas con tres piezas para redes: alertas en el mar, voluntariado y socios.', 'Piezas para redes sociales.'),
                 img('botes-salvavidas', '03-logo-centenario.webp', 919, 1711, 'Logotipo conmemorativo del centenario de los Botes Salvavidas: el número 100 en naranja, rojo y azul, con la leyenda Desde 1925 y el nombre CV Bote Salvavidas Valparaíso.', 'Logotipo del centenario.')]),
    dict(slug='khronos', cats=['marcas'], landing='marcas', title='Cerveza Khronos', mark='Kh', kind='Cerveza artesanal · Rebranding y packaging', year='2023', featured=True,
         summary='Rebranding para una cervecería artesanal nacida en las bierfest. Buscamos el sentido de su nombre en su raíz griega, khronos, tiempo, y lo convertimos en el concepto que guía la marca: tómate el tiempo.',
         tags=['Estrategia', 'Identidad', 'Packaging'], role='Estrategia, concepto, identidad y packaging', client='Cervecería Khronos', status='Propuesta de rebranding, no implementada', proposal=True,
         # El orden en la página del caso lo fija 4c_khronos.py
         images=[img('khronos', '05-logotipo.jpg', 1672, 941, 'Logotipo de Cerveza Khronos con el tagline “Tómate el tiempo” en blanco sobre un muro naranja.', 'Logotipo.'),
                 img('khronos', '01-linea-botellas.jpg', 1672, 941, 'Cuatro botellas de Cerveza Khronos flotando: American Pale Ale, Stout, IPA y Golden Ale.', 'Línea de cervezas.'),
                 img('khronos', '02-colores-variedades.jpg', 1254, 1254, 'Fila de botellas Khronos con etiquetas de colores para cada variedad.', 'Un color por variedad.'),
                 img('khronos', '03-botella-stout.jpg', 1254, 1254, 'Botella de Cerveza Khronos Stout sobre un bloque de piedra.', 'Etiqueta Stout.'),
                 img('khronos', '04-botella-american-pale-ale.jpg', 1254, 1254, 'Botella de Cerveza Khronos American Pale Ale con el tagline “Tómate el tiempo” sobre fondo naranja.', 'Etiqueta American Pale Ale.'),
                 img('khronos', '06-logo-vertical.jpg', 1808, 1816, 'Logotipo vertical de Khronos sobre su retícula de construcción: «KHR» sobre «N8S», con el reloj de arena naranja como O y «Cerveza artesanal» arriba y abajo.', 'Logotipo vertical y su construcción.'),
                 img('khronos', '07-sello.jpg', 1808, 1816, 'Sello circular de Khronos sobre su retícula: «Cerveza artesanal», «Desde 2013», «De la bierfest a tu hogar» y «Tómate el tiempo» alrededor del logotipo.', 'Sello y su construcción.'),
                 img('khronos', '08-etiqueta-stout.jpg', 2000, 1140, 'Etiqueta de Khronos Stout en café oscuro con un reloj de arena ilustrado en naranja, la descripción de la cerveza, ingredientes, maridajes y nivel de amargor.', 'Etiqueta Stout desplegada.'),
                 img('khronos', '09-tipografia.jpg', 2000, 970, 'Muestra tipográfica de Khronos: letras serif slab en blanco y amarillo sobre fondo naranja, en versión gruesa y delgada.', 'Tipografía.'),
                 img('khronos', '10-simbolo.jpg', 2000, 1719, 'Construcción del símbolo de Khronos: un reloj de arena crema sobre naranja trazado con diagonales y ejes, con la nota «Nuestro símbolo es el tiempo, el cual debe ser usado junto al logo a través de los diversos puntos de contacto de la marca».', 'Construcción del símbolo.'),
                 img('khronos', '11-ilustracion.jpg', 1514, 2000, 'Ilustración en naranja de un reloj de arena con un lúpulo en la parte superior y la arena cayendo, con textura de grabado sobre fondo crema.', 'Ilustración del reloj de arena con lúpulo.')]),
    dict(slug='citrex', cats=['marcas'], landing='marcas', title='Citrex', mark='Cx', kind='Productos químicos industriales · Rebranding y packaging', year='2021', featured=False,
         summary='Rebranding para Citrex Chile, que desarrolla productos de limpieza, desinfección y aditivos para la industria. Una identidad más clara y un sistema de etiquetas para que cada producto se distinga a simple vista, también en bodega.',
         tags=['Identidad', 'Packaging'], role='Rebranding, manual de marca y sistema de etiquetas', client='Citrex Chile', team='Con Hans Kohnenkamp',
         # El orden en la página del caso lo fija 4l_citrex.py
         images=[img('citrex', '12-portada-bidon.jpg', 1200, 1500, 'Bidón de 5 kg de Anolex de Citrex sobre un fondo claro con líneas diagonales menta.', 'Bidón Anolex.'),
                 img('citrex', '01-logotipo-aplicaciones.jpg', 1770, 1083, 'Logotipo de Citrex y su isotipo CX en blanco, azul marino y turquesa sobre fondos de la paleta, con el tagline «Mejores prácticas, nuevos productos».', 'Logotipo e isotipo.'),
                 img('citrex', '02-paleta-colores.jpg', 1770, 844, 'Paleta de Citrex: azul marino 289 C, verde petróleo 7722 C, turquesa 3262 C y amarillo 1345 C, con sus valores Hex, RGB y CMYK, más blanco, dos grises y negro.', 'Paleta de colores.'),
                 img('citrex', '03-construccion-logotipo.jpg', 1770, 1181, 'Manual de marca de Citrex abierto en la construcción del logotipo y del isotipo CX, trazados sobre una retícula turquesa.', 'Construcción del logotipo.'),
                 img('citrex', '04-formatos-logotipo.jpg', 1770, 2577, 'Página del manual de marca con los formatos del logotipo: horizontal, reducido o isotipo, etiqueta vertical, cuadrado o avatar y favicon.', 'Formatos del logotipo.'),
                 img('citrex', '05-credencial.jpg', 1770, 1475, 'Credencial y cinta de Citrex en turquesa y azul marino, con el logotipo y el tagline «Mejores prácticas, nuevos productos».', 'Credencial.'),
                 img('citrex', '06-grilla-etiquetado.jpg', 1770, 1179, 'Manual de marca abierto en la grilla de etiquetado de productos industriales, con la etiqueta de Trex D CIP en dos tamaños.', 'Grilla de etiquetado.'),
                 img('citrex', '07-fichas-tecnicas.jpg', 1770, 1895, 'Fichas técnicas de Anolex y Reversan con el producto, sus parámetros fisicoquímicos, descripción y características.', 'Fichas técnicas.'),
                 img('citrex', '08-bidon-anolex.png', 1999, 2000, 'Bidón de 5 kg de Anolex, desinfectante listo para usar de Citrex, con etiqueta blanca, franja turquesa y sello «Listo para usar».', 'Etiqueta Anolex.'),
                 img('citrex', '09-balde-vitatrex.png', 1414, 2000, 'Balde azul de 20 kg de Vitatrex, aditivo alimenticio en base a ácidos orgánicos, con etiqueta de franja verde.', 'Etiqueta Vitatrex.'),
                 img('citrex', '11-linea-aseo-desinfeccion.jpg', 1770, 500, 'Familia de aseo y desinfección de Citrex: Anolex, Reversan, Trex D Olex y Trex D CIP en tambores, baldes y bidones, junto a personal sanitizando con trajes de protección.', 'Familia aseo y desinfección.'),
                 img('citrex', '10-linea-productos.jpg', 1770, 2124, 'Línea de productos Citrex en bidones y tambores, ordenada en cuatro categorías: aseo y desinfección, higiene y cuidado personal, tratamiento de olores y aditivos alimenticios.', 'Línea de productos por categoría.')]),
]

# LAB*502: si falta alguna imagen en img/proyectos/lab502/, se omite en vez de dejar un enlace roto
# (rutas relativas a la raíz del proyecto, desde donde se ejecuta build.py)
import os as _os
for _pr in PROJECTS:
    if _pr['slug'] == 'lab502':
        _keep = []
        for _im in _pr['images']:
            if _os.path.exists(_im['src']):
                _keep.append(_im)
        _pr['images'] = _keep

AUDITOR_ART = '''<div class="mini-window">
                <div class="mini-bar"><i></i><i></i><i></i><span></span></div>
                <div class="mini-report">
                  <div class="mini-gauge"><span>78</span></div>
                  <div class="mini-lines"><span class="sk sk-w80"></span><span class="sk sk-w60"></span><span class="sk sk-w40"></span><div class="mini-pills"><span>Cumple</span><span>Art. 14 ter</span></div></div>
                </div>
              </div>'''


def img_tag(im, cls='', lazy=True):
    c = (cls + (' fit-contain' if im['fit'] else '')).strip()
    src, w, h, alt = im['src'], im['w'], im['h'], im['alt']
    return (f'<img src="{{p}}{src}" width="{w}" height="{h}" alt="{alt}"'
            + (f' class="{c}"' if c else '') + (' loading="lazy"' if lazy else '') + ' decoding="async">')


def project_art(pr, lazy=True):
    # card: imagen de la tarjeta del proyecto (nombre de archivo); si no se indica, la primera del caso
    if pr['images']:
        im = next((i for i in pr['images'] if i['src'].endswith('/' + pr['card'])), pr['images'][0]) if pr.get('card') else pr['images'][0]
        # card_arriba: la tarjeta muestra la parte superior de la imagen en vez del centro
        return img_tag(im, 'img-arriba' if pr.get('card_arriba') else '', lazy=lazy)
    if pr['mark'] is None:
        return AUDITOR_ART
    # EDITAR: reemplazar por una imagen del proyecto (<img src="..." alt="" width height>)
    return f'''<div class="ph-art"><span class="ph-mark">{pr['mark']}</span><span class="sk-stack"><span class="sk sk-w80"></span><span class="sk sk-w55"></span></span></div>'''


def project_card(pr, heading='h3'):
    tags = ''.join(f'<li class="tag">{t}</li>' for t in pr['tags'])
    return f'''          <a class="card project" href="{{p}}proyectos/{pr['slug']}.html">
            <div class="project-art" aria-hidden="true">
              {project_art(pr)}
            </div>
            <div class="project-body">
              <span class="eyebrow-text">{pr['kind']} · {pr['year']}</span>
              <{heading} class="title">{pr['title']}</{heading}>
              <p>{pr['summary']}</p>
              <div class="project-meta">
                <ul class="tag-list" aria-label="Disciplinas">{tags}</ul>
                <span class="link-arrow">Ver caso <svg class="icon" aria-hidden="true"><use href="{{p}}img/icons.svg#i-arrow"/></svg></span>
              </div>
            </div>
          </a>
'''


def _caso_vecino(pr, etiqueta, lado):
    """Tarjeta de proyecto vecino: imagen lateral difuminada hacia el texto (mismo efecto que el blog). Sin imagen, solo texto."""
    texto = '<div class="caso-texto"><span>' + etiqueta + '</span><strong>' + pr['title'] + '</strong></div>'
    foto = ''
    if pr['images']:
        im = pr['images'][0]
        foto = ('<figure class="caso-foto"><img src="{p}' + im['src'] + '" width="' + str(im['w']) + '" height="' + str(im['h'])
                + '" alt="' + im['alt'] + '" loading="lazy" decoding="async"></figure>')
    contenido = foto + texto if lado == 'izq' else texto + foto
    clase = 'card caso-vecino caso-vecino-' + lado + (' con-foto' if foto else '')
    return '<a class="' + clase + '" href="' + pr['slug'] + '.html">' + contenido + '</a>'


def _vecinos(pr):
    # Los proyectos con en_portafolio=False no aparecen como vecinos (el propio caso sí conserva su lugar)
    lista = [x for x in PROJECTS if x.get('en_portafolio', True) or x['slug'] == pr['slug']]
    i = [x['slug'] for x in lista].index(pr['slug'])
    return lista[i - 1], lista[(i + 1) % len(lista)]


def case_ruta(pr):
    """Fila superior del caso: ruta a la izquierda y flechas al proyecto anterior y siguiente a la derecha."""
    prev, nxt = _vecinos(pr)
    return ('<div class="case-ruta">'
            '<ol class="breadcrumb" aria-label="Ruta"><li><a href="{home}">Inicio</a></li><li><a href="{p}proyectos/index.html">Proyectos</a></li>'
            f'<li aria-current="page">{pr["title"]}</li></ol>'
            '<nav class="pl-carrusel-botones" aria-label="Navegar entre proyectos">'
            f'<a class="btn btn-secondary" href="{prev["slug"]}.html" rel="prev" aria-label="Proyecto anterior: {prev["title"]}">&larr;</a>'
            f'<a class="btn btn-secondary" href="{nxt["slug"]}.html" rel="next" aria-label="Proyecto siguiente: {nxt["title"]}">&rarr;</a>'
            '</nav></div>')


def case_nav(pr):
    prev, nxt = _vecinos(pr)
    tarjetas = _caso_vecino(prev, 'Proyecto anterior', 'izq') + _caso_vecino(nxt, 'Proyecto siguiente', 'der')
    return ('    <section class="panel panel-plain section" aria-label="Otros proyectos">\n'
            '      <div class="container">\n'
            '        <nav class="case-nav" aria-label="Más proyectos">' + tarjetas + '</nav>\n'
            '      </div>\n'
            '    </section>\n')


# ---- Caso de estudio: composición minimalista (referencia: wama.com.br/cases) ----
# Arriba: columna fija con título, datos, disciplinas y resumen; a la derecha, las imágenes apiladas.
# Abajo: el detalle del caso en una sola columna de lectura.

def case_media(pr, placeholders=()):
    """Imágenes apiladas del caso. Sin imágenes: la portada ilustrada y marcadores (EDITAR)."""
    if pr['images']:
        return ''.join(f'\n            <figure>{img_tag(im, lazy=i > 0)}</figure>' for i, im in enumerate(pr['images']))
    out = f'\n            <figure class="case-art" aria-hidden="true">{project_art(pr, lazy=False)}</figure>'
    # EDITAR: reemplazar los marcadores por <img src="..." alt="..." width="..." height="..." loading="lazy">
    out += ''.join(f'\n            <figure><div class="media-ph" role="img" aria-label="Imagen pendiente: {c}"><svg class="icon" aria-hidden="true"><use href="{{p}}img/icons.svg#i-image"/></svg>{c}</div></figure>'
                   for c in placeholders)
    return out


def case_intro(pr, summary, facts, actions=''):
    rows = ''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in facts)
    chips = ''.join(f'<li>{t}</li>' for t in pr['tags'])
    return f'''    <section class="case-intro" aria-labelledby="page-title">
      <div class="container">{case_ruta(pr)}</div>
      <div class="container case-intro-grid">
        <div class="case-aside">
          <h1 class="case-title" id="page-title">{pr['title']}</h1>
          <dl class="case-meta">{rows}</dl>
          <ul class="case-chips" aria-label="Disciplinas">{chips}</ul>
          <p class="case-summary">{summary}</p>{actions}
        </div>
        <div class="case-media">{case_media(pr, pr.get('placeholders', ('Imagen del proyecto', 'Imagen del proyecto')))}
        </div>
      </div>
    </section>
'''


def case_rows(items):
    """Lista de responsabilidades: nombre y descripción."""
    return '<dl class="case-rows">' + ''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in items) + '</dl>'


def case_steps(items):
    return '<ol class="case-steps">' + ''.join(f'<li><strong>{k}</strong><span>{v}</span></li>' for k, v in items) + '</ol>'


def case_stats(items):
    return '<dl class="case-stats">' + ''.join(f'<div><dt>{n}</dt><dd>{t}</dd></div>' for n, t in items) + '</dl>'


def case_quote(text, cite):
    return f'<blockquote class="case-quote"><p>“{text}”</p><cite>{cite}</cite></blockquote>'


def case_detail(statement, sections):
    """sections: lista de (id, título, html). El título lleva <strong> en la palabra clave."""
    secs = ''.join(f'''
        <section class="case-sec" aria-labelledby="{sid}-title">
          <h2 class="case-sec-title" id="{sid}-title"><span class="numtag">{i:02d}</span>{title}</h2>
          <div class="case-text">{html}</div>
        </section>''' for i, (sid, title, html) in enumerate(sections, 1))
    return f'''
    <article class="case-detail" aria-label="Detalle del caso">
      <div class="container case-read">
        <p class="case-statement">{statement}</p>{secs}
      </div>
    </article>
'''


def case_facts(pr, *extra):
    """Ficha del caso: cliente, año, rol y estado (si lo tiene), más filas extra opcionales."""
    facts = [('Cliente', pr['client']), ('Año', pr['year']), ('Rol', pr['role'])] + list(extra)
    if pr.get('status'):
        facts.append(('Estado', pr['status']))
    return facts


# ---- SEO: imagen para compartir y datos estructurados (schema.org en JSON-LD) ----
# Frase de identidad de tools/narrativa/01-narrativa-y-casos.md ("Para que la IA te recomiende"), siempre igual.
IDENTIDAD = 'Luis Vicencio es diseñador y Product Owner en Chile, especializado en branding, diseño web, UX/UI y gestión de productos digitales con Scrum.'
PERFILES = ['https://www.linkedin.com/in/luisvicenciodesign', 'https://www.behance.net/LuisHVicencio']
TELEFONO = '+56958217041'
PERSON_ID = SITE + '#luis'


def person_ld(**extra):
    d = {'@context': 'https://schema.org', '@type': 'Person', '@id': PERSON_ID, 'name': 'Luis Vicencio', 'url': SITE,
         'jobTitle': 'Diseñador y Product Owner', 'description': IDENTIDAD, 'image': SITE + 'img/marca/luis-vicencio-retrato.png',
         'email': 'mailto:' + EMAIL, 'telephone': TELEFONO, 'sameAs': PERFILES,
         'address': {'@type': 'PostalAddress', 'addressCountry': 'CL'}}
    d.update(extra)
    return d


def service_ld(name, description, url, lang='es'):
    return {'@context': 'https://schema.org', '@type': 'Service', 'name': name, 'description': description, 'url': SITE + url,
            'serviceType': name, 'provider': {'@id': PERSON_ID}, 'areaServed': {'@type': 'Country', 'name': 'Chile'}, 'inLanguage': lang}


def faq_ld(items, lang='es'):
    import re as _re
    return {'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': lang,
            'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': _re.sub('<[^>]+>', '', a)}} for q, a in items]}


def case_og(pr):
    """Imagen para compartir del caso (img/og/<slug>.jpg si existe; si no, la general)."""
    return f"img/og/{pr['slug']}.jpg" if pr['images'] else None


def case_seo(pr, desc):
    """og:image y CreativeWork para la página de un caso."""
    og = case_og(pr)
    ld = {'@context': 'https://schema.org', '@type': 'CreativeWork', 'name': pr['title'], 'description': desc,
          'url': SITE + f"proyectos/{pr['slug']}.html", 'dateCreated': pr['year'][:4], 'creator': {'@id': PERSON_ID},
          'author': {'@type': 'Person', 'name': 'Luis Vicencio', 'url': SITE}, 'keywords': ', '.join(pr['tags']),
          'image': SITE + (og or 'img/og/general.jpg'), 'inLanguage': 'es'}
    if pr['client'] != 'Producto propio':
        ld['sourceOrganization'] = {'@type': 'Organization', 'name': pr['client']}
    # Casos fuera del portafolio (en_portafolio=False, aún con imágenes pendientes): no se indexan hasta publicarlos
    return dict(og_image=og, og_alt=pr['images'][0]['alt'] if pr['images'] else None, jsonld=[ld], noindex=not pr.get('en_portafolio', True))


def case_page(pr, title, desc, summary, statement, sections, facts=None, cta_title=None, cta_lead=None, actions=''):
    """Página de caso con la plantilla: ficha, secciones, botón a su landing y navegación."""
    page(f"proyectos/{pr['slug']}.html", title, desc, current='proyectos', ogtype='article', contact=False, html_class='motion inicio caso', extra_css=['css/inicio.css'],
         **case_seo(pr, desc), body=case_intro(pr, summary, facts or case_facts(pr), actions) + case_detail(statement, sections) + case_nav(pr))


# ---- Piezas del inicio (index.html; index-v2.html tiene las suyas en fragmentos/) ----
from urllib.parse import quote

# WhatsApp con mensaje precargado de la landing Marcas (texto de tools/narrativa/02-landing-marcas.md)
WA_MARCAS = 'https://wa.me/56958217041?text=' + quote('Hola Luis, tengo un negocio de [rubro] y me interesa [identidad visual / branding estratégico / sitio web]. Mi plazo es [plazo].')
_clients = ['Fuchi Chao', 'LAB*502', 'Sustentando', 'Uvenergy', 'Bytequest', 'Yomecontrolo', 'Bowraps', 'Botes Salvavidas']
# Logotipos para la cinta (nombre → (archivo, ancho, alto)); el resto se muestra como texto.
# EDITAR: idealmente reemplazar por SVG o PNG de mayor resolución (Khronos mide solo 56 × 25 px).
_client_logos = {'Cerveza Khronos': ('khronos.png', 56, 25), 'Sustentando': ('sustentando.png', 218, 64), 'Yomecontrolo': ('yomecontrolo.png', 156, 38)}


def _client_item(name):
    if name in _client_logos:
        f, w, h = _client_logos[name]
        return f'<li class="v2-marquee-logo"><img src="img/logos/{f}" width="{w}" height="{h}" alt="{name}" loading="lazy" decoding="async"></li>'
    return f'<li>{name}</li>'


_marquee = ''.join(_client_item(c) for c in _clients)
HOME_HERO = f'''    <!-- HERO -->
    <section class="v2-hero-shell" aria-labelledby="v2-title">
      <div class="v2-hero">
        <img class="v2-hero-bg" src="img/marca/hero-fondo.jpg" width="2000" height="1333" alt="" decoding="async" fetchpriority="high">
        <div class="v2-hero-top">
          <span class="v2-eyebrow"><i aria-hidden="true"></i>Luis Vicencio · Diseño de marca</span>
          <h1 class="v2-hero-title" id="v2-title">Marcas para pymes que quieren <strong>dejar huella</strong>.</h1>
          <p class="v2-hero-lead">Defino el propósito de tu marca y lo convierto en una identidad que invita a tus clientes a ir contigo. Branding estratégico, identidad visual y sitios web para pymes y empresas en Chile.</p>
        </div>
        <div class="v2-hero-bottom">
          <div class="v2-hero-cta">
            <div class="btn-row">
              <a class="btn btn-primary v2-btn-light" href="{WA_MARCAS}" rel="noopener noreferrer" target="_blank">Conversemos sobre tu marca<span class="sr-only"> (WhatsApp, se abre en una pestaña nueva)</span> <svg class="icon" aria-hidden="true"><use href="img/icons.svg#i-arrow"/></svg></a>
              <a class="btn v2-btn-ghost" href="{{home}}#proyectos">Ver proyectos</a>
            </div>
          </div>
        </div>
      </div>
    </section>

'''

HOME_MARQUEE = '''    <!-- CINTA DE CLIENTES -->
    <section class="v2-marquee" aria-label="Marcas con las que he trabajado">
      <p class="v2-marquee-lead">Han trabajado conmigo</p>
      <div class="v2-marquee-track">
        <ul>{marquee}</ul>
        <ul aria-hidden="true">{marquee}</ul>
      </div>
    </section>

'''.replace('{marquee}', _marquee)


# Servicios: los usan la página /servicios y el inicio
SERVICIOS = [
    ('Estrategia de marca', 'Para que te elijan por algo más que el precio. Defino qué te diferencia y cómo explicarlo para que tus clientes entiendan por qué comprarte.',
     ['Diagnóstico de marca', 'Análisis de competencia', 'Definición de audiencias', 'Modelo de negocio', 'Propuesta de valor',
      'Posicionamiento', 'Personalidad y tono de voz', 'Mensajes clave', 'Experiencia de marca', 'Mapa de puntos de contacto', 'Documento de estrategia']),
    ('Identidad de marca', 'Para que tu empresa inspire confianza desde el primer vistazo. Tu equipo tendrá un sistema claro y dejará de improvisar cada pieza.',
     ['Logotipo y variantes', 'Paleta de color', 'Sistema tipográfico', 'Iconografía', 'Elementos gráficos',
      'Design System', 'Manual de marca', 'Papelería', 'Plantillas para RRSS', 'Packaging']),
    ('Diseño de producto', 'Creo o evoluciono productos digitales que responden a necesidades reales y mejoran la experiencia.',
     ['Investigación de usuarios', 'Mapa de experiencia', 'Arquitectura de información', 'Flujos de usuario', 'Wireframes',
      'Diseño de interfaces', 'Prototipo interactivo', 'Design System', 'Especificaciones para desarrollo', 'Planificación de desarrollo']),
    ('Páginas web', 'Diseño sitios claros y funcionales que presentan tu negocio y facilitan que te contacten.',
     ['Estructura del sitio', 'Wireframes', 'Diseño web', 'Versión móvil', 'Prototipo navegable',
      'Desarrollo del sitio', 'Tienda online', 'WooCommerce', 'Agendamiento online', 'Formulario de contacto', 'SEO inicial', 'Analítica', 'Cumplimiento Ley 21.719', 'Publicación']),
]
SERVICIOS_ICONOS = {'Estrategia de marca': 'i-target', 'Identidad de marca': 'i-pen', 'Diseño de producto': 'i-layers', 'Páginas web': 'i-code'}
SERVICIOS_EN = [
    ('Brand strategy', 'So people choose you for more than price. I define what sets you apart and how to explain it so your customers understand why to buy from you.',
     ['Brand diagnosis', 'Competitor analysis', 'Audience definition', 'Business model', 'Value proposition',
      'Positioning', 'Personality and tone of voice', 'Key messages', 'Brand experience', 'Touchpoint map', 'Strategy document']),
    ('Brand identity', 'So your company inspires trust at first glance. Your team gets a clear system and stops improvising every piece.',
     ['Logo and variants', 'Color palette', 'Type system', 'Iconography', 'Graphic elements',
      'Design System', 'Brand guidelines', 'Stationery', 'Social media templates', 'Packaging']),
    ('Product design', 'I create or evolve digital products that respond to real needs and improve the experience.',
     ['User research', 'Experience map', 'Information architecture', 'User flows', 'Wireframes',
      'Interface design', 'Interactive prototype', 'Design System', 'Development specifications', 'Development planning']),
    ('Websites', 'I design clear, functional sites that present your business and make it easy to contact you.',
     ['Site structure', 'Wireframes', 'Web design', 'Mobile version', 'Navigable prototype',
      'Site development', 'Online store', 'WooCommerce', 'Online booking', 'Contact form', 'Initial SEO', 'Analytics', 'Chilean Law 21.719 compliance', 'Launch']),
]
