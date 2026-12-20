// Um link direto para um item abre os avisos em volta dele. Os da história principal continuam fechados.
const abrir = () => {
  const alvo = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  let aviso = alvo?.closest('details');
  if (!alvo || !aviso) return;
  for (; aviso; aviso = aviso.parentElement?.closest('details')) {
    if (aviso.classList.contains('historia')) return;
    aviso.open = true;
  }
  alvo.scrollIntoView();
};
abrir();
addEventListener('hashchange', abrir);
