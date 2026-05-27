export const getMobileStyles = (isLight: boolean, disableCustomCursor: boolean) => `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap');

  :root { --bg-color: ${isLight ? '#ffffff' : '#050507'}; }
  body {
    background-color: var(--bg-color);
    font-family: 'Cairo', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    ${disableCustomCursor ? '' : 'cursor: none;'}
  }
  ${disableCustomCursor ? '' : `
  *:not(input):not(textarea) { cursor: none !important; }
  input, textarea { cursor: text !important; }
  `}

  *, ::before, ::after {
    transition-property: background-color, border-color, color, fill, stroke, box-shadow;
    transition-duration: 500ms;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }

  @keyframes mesh-pan { 0% { background-position: 0% 0%; } 25% { background-position: 100% 0%; } 50% { background-position: 100% 100%; } 75% { background-position: 0% 100%; } 100% { background-position: 0% 0%; } }
  .mesh-bg-dark {
    background-color: #050507; background-image: radial-gradient(circle at 15% 50%, rgba(108, 99, 255, 0.08), transparent 50%), radial-gradient(circle at 85% 30%, rgba(16, 185, 129, 0.08), transparent 50%), radial-gradient(circle at 50% 80%, rgba(6, 182, 212, 0.08), transparent 50%); background-size: 150% 150%; animation: mesh-pan 25s linear infinite;
  }
  .mesh-bg-light {
    background-color: #f8fafc; background-image: radial-gradient(circle at 15% 50%, rgba(108, 99, 255, 0.15), transparent 50%), radial-gradient(circle at 85% 30%, rgba(16, 185, 129, 0.15), transparent 50%), radial-gradient(circle at 50% 80%, rgba(6, 182, 212, 0.15), transparent 50%); background-size: 150% 150%; animation: mesh-pan 25s linear infinite;
  }
`;