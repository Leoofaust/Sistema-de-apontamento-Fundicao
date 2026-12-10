/* Constantes do domínio: operador de exemplo, turnos, processos e máquinas. */
let ME='Carlos Mendes';const OPS=['Carlos Mendes','Ana Ribeiro','João Pereira','Marta Souza'],WIN=864e5;
const SH=['22x06','06x14','14x22'],START=[-2,6,14],T='Tarugo',LI='Lingote',V='Vergalhão';
const MACH={Lingote:['Lingoteira 1','Lingoteira 2'],Tarugo:['Poço 5','Poço 6','Poço 7'],Vergalhão:['Properzi 3']};
const MS=Object.entries(MACH).flatMap(([p,l])=>l.map(m=>({p,m})));
