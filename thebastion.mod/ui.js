// The Bastion interface: one stylesheet over the game's own. It changes colours, edges and patterns only.
export function bastionUI(api) {
  document.getElementById('bastion-ui')?.remove();
  const link = document.createElement('link');
  link.id = 'bastion-ui';
  link.rel = 'stylesheet';
  link.href = api.url + 'ui/ui.css';
  document.head.append(link);
}
