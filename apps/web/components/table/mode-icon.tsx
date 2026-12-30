/** Símbolo cheio de cada jogo (24 x 24). É texto fixo porque as cenas também
 *  desenham o símbolo no verso das cartinhas. */
export const MODE_ICONS: Record<string, string> = {
  'word-hint': '<path fill-rule="evenodd" d="M12 4C6 4 2 9 1 12c1 3 5 8 11 8s10-5 11-8c-1-3-5-8-11-8zm0 3a5 5 0 110 10 5 5 0 010-10zm0 2.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z"/>',
  'hidden-name': '<path fill-rule="evenodd" d="M1 5c7 3 15 3 22 0 1 9-3 15-7 14-2 0-2-3-4-3s-2 3-4 3C4 20 0 14 1 5zm4 5c1 3 4 3 5 1-1-1-3-2-5-1zm14 0c-2-1-4 0-5 1 1 2 4 2 5-1z"/>',
  'top10-duvido': '<path d="M1 3h5v5H1zM9 3h14v5H9zM1 10h5v5H1zM9 10h14v5H9zM1 17h5v5H1zM9 17h14v5H9z"/>',
  'who-knows-you': '<g fill="none" stroke="currentColor" stroke-width="3.600"><circle cx="8.300" cy="12" r="5.800"/><circle cx="15.700" cy="12" r="5.800"/></g>',
  'who-am-i': '<path d="M12 1c-5 0-8 3-8 7h5c0-2 1-3 3-3s3 1 3 2.500c0 3-5.500 3-5.500 8.500h5c0-3.500 5.500-4 5.500-9C20 3 17 1 12 1zM9.300 18h5.400v5H9.300z"/>',
  'quem-sabe-mais': '<path d="M8 1h4l-1 5h5l1-5h4l-1 5h3v4h-4l-1 4h4v4h-5l-1 5h-4l1-5H8l-1 5H3l1-5H1v-4h4l1-4H2V6h5zm2 9l-1 4h5l1-4z" fill-rule="evenodd"/>',
  'pistas': '<path fill-rule="evenodd" d="M10 1a9 9 0 105.300 16.300l5 5 2.800-2.800-5-5A9 9 0 0010 1zm0 4a5 5 0 110 10 5 5 0 010-10z"/>',
  'conversa-fiada': '<path fill-rule="evenodd" d="M4 2h16a3 3 0 013 3v10a3 3 0 01-3 3h-7l-6 5v-5H4a3 3 0 01-3-3V5a3 3 0 013-3zm2 4v5h3c0 1-.6 1.800-2 2v2c3-.2 4.500-2 4.500-5V6zm7 0v5h3c0 1-.6 1.800-2 2v2c3-.2 4.500-2 4.500-5V6z"/>',
  'na-medida': '<path fill-rule="evenodd" d="M12 4A11 11 0 001 15v4h22v-4A11 11 0 0012 4zm5.3 3.7l-3.1 7.7a2.6 2.6 0 11-2.500-1z"/>',
  'quem-da-menos': '<path d="M12.600 1.600l5.800 5.800-1.500 1.500-1-1-5 5 1 1-1.500 1.500-5.800-5.800 1.500-1.500 1 1 5-5-1-1zM13.800 11.300l1.500-1.500 7.200 7.200a1.600 1.600 0 0 1-2.300 2.300l-7.100-7.200zM1.500 19.500h11v3h-11z"/>',
  stop: '<path d="M7.500 1.500h9l6 6v9l-6 6h-9l-6-6v-9zM11 5.500v7.500h2v-7.500zM11 15.500v2.500h2v-2.500z" fill-rule="evenodd"/>',
  'ranking-maluco': '<path d="M8.500 2h7v20h-7zM1 10h6v12H1zM17 14h6v8h-6z"/>',
  'amigo-da-onca': '<ellipse cx="4" cy="10" rx="3" ry="4"/><ellipse cx="9.200" cy="5" rx="3" ry="4"/><ellipse cx="15" cy="5" rx="3" ry="4"/><ellipse cx="20" cy="10" rx="3" ry="4"/><path d="M12 11c-4 0-7 4-7 8 0 3 3 4 7 3 4 1 7 0 7-3 0-4-3-8-7-8z"/>',
}

export function ModeIcon({ modeId }: { modeId: string }) {
  return <svg className="mode-icon" viewBox="0 0 24 24" aria-hidden dangerouslySetInnerHTML={{ __html: MODE_ICONS[modeId] ?? MODE_ICONS['word-hint'] }} />
}
