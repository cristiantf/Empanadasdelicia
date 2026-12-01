# Empanaditas Delicias

> *"El sabor tradicional que conquista tu paladar"*

Página web comercial y promocional desarrollada para el emprendimiento gastronómico **Empanaditas Delicias**, proyecto académico de la carrera de **Desarrollo de Software** del **Instituto Superior Tecnológico Alberto Enríquez (ISTAE)**, San Lorenzo, Ecuador.

## Estructura del Proyecto

```text
Empanadasdelicia/
├── index.html          # Estructura principal HTML5 + Bootstrap 5
├── css/
│   └── styles.css      # Estilos personalizados (amarillo dorado, naranja, negro y blanco)
├── js/
│   └── app.js          # Carrito de compras, validaciones, WhatsApp, QR y campos editables
├── img/
│   ├── logo.jpg                # Logotipo oficial de Empanaditas Delicias
│   ├── empanadas-hero.jpg      # Fotografía principal del producto
│   └── empanadas-producto.jpg  # Fotografía del catálogo
└── README.md
```

## Configuración Rápida

Abre [`js/app.js`](js/app.js) y edita el objeto `CONFIG` al inicio del archivo:

1. **Número oficial de WhatsApp:**
   ```js
   WHATSAPP_NUMBER: '593991234567', // Código de país + número sin "+"
   ```
2. **Datos de la Feria Gastronómica:**
   - Pueden editarse directamente desde la página web haciendo clic en **"Editar datos"** dentro de la sección de la feria (se guardan en `localStorage`), o en `CONFIG.FAIR_DEFAULTS`.
3. **Redes sociales (opcional):**
   - Agrega enlaces reales en `CONFIG.SOCIAL_LINKS` cuando estén disponibles.

## Funcionalidades Implementadas

- Navegación responsive con acceso rápido al carrito.
- Catálogo oficial con el producto único: **Empanada de maíz rellena de pollo + cola incluida ($1,00 USD)**.
- Carrito de compras funcional con cálculo automático de cantidades, subtotal y total.
- Formulario de pedido validado con generación automática de mensaje para WhatsApp.
- Código QR dinámico descargable para acceso rápido durante la feria gastronómica.
- Campos editables para fecha, horario y ubicación del stand.
- Secciones institucionales: Nosotros, Proceso de Elaboración, Equipo ISTAE y Contacto.
