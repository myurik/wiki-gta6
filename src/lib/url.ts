// Todo link interno passa por aqui, para funcionar também em /nome-do-repositorio/.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (rota: string) => base + rota;
