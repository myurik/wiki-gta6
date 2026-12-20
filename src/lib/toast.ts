// Aviso rápido na tela. Precisa do componente Toast.astro na página.
interface Opcoes {
  erro?: boolean;
  acao?: { rotulo: string; fazer: () => void };
}

let relogio: ReturnType<typeof setTimeout> | undefined;
let aoAgir: (() => void) | undefined;
let duracao = 0;
let voltarPara: HTMLElement | null = null;
let pronto = false;

const partes = () => {
  const toast = document.querySelector<HTMLElement>('#toast')!;
  return { toast, texto: toast.querySelector('p')!, acao: toast.querySelector<HTMLButtonElement>('.acao')! };
};
const contar = () => {
  clearTimeout(relogio);
  relogio = setTimeout(fechar, duracao);
};

export function fechar() {
  const { toast } = partes();
  clearTimeout(relogio);
  const tinhaFoco = toast.contains(document.activeElement);
  toast.hidden = true;
  aoAgir = undefined;
  if (tinhaFoco) voltarPara?.focus();
}

export function mostrarToast(mensagem: string, { erro = false, acao }: Opcoes = {}) {
  const { toast, texto, acao: botao } = partes();
  if (!pronto) {
    pronto = true;
    // Com o mouse ou o foco em cima, o aviso espera.
    toast.addEventListener('pointerenter', () => clearTimeout(relogio));
    toast.addEventListener('pointerleave', contar);
    toast.addEventListener('focusin', () => clearTimeout(relogio));
    toast.addEventListener('focusout', contar);
    toast.addEventListener('keydown', (e) => e.key === 'Escape' && fechar());
    toast.querySelector('.fechar')!.addEventListener('click', fechar);
    botao.addEventListener('click', () => {
      const fazer = aoAgir;
      fechar();
      fazer?.();
    });
  }
  const foco = document.activeElement;
  if (foco instanceof HTMLElement && !toast.contains(foco)) voltarPara = foco;

  texto.textContent = mensagem;
  toast.dataset.tipo = erro ? 'erro' : 'certo';
  botao.hidden = !acao;
  botao.textContent = acao?.rotulo ?? '';
  aoAgir = acao?.fazer;
  toast.hidden = true;
  void toast.offsetWidth; // recomeça a animação quando um aviso substitui outro
  toast.hidden = false;
  duracao = acao ? 15_000 : erro ? 10_000 : 6_000;
  contar();

  // Esvazia e preenche depois, para o leitor de tela anunciar mesmo uma mensagem repetida.
  const status = document.querySelector('#toast-status')!;
  const alerta = document.querySelector('#toast-alerta')!;
  status.textContent = alerta.textContent = '';
  setTimeout(() => ((erro ? alerta : status).textContent = acao ? `${mensagem} Há um botão ${acao.rotulo}.` : mensagem), 100);

  // Quem usa o teclado vai direto para a ação, que está longe na ordem da página.
  if (acao && voltarPara?.matches(':focus-visible')) botao.focus();
}
