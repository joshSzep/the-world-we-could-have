if(self===top){
  const header=document.createElement('header')
  header.style.cssText='display:block;padding:12px;background:#111;color:white;text-align:center;font:14px system-ui'
  const a=document.createElement('a')
  a.href='../../../reader.html#'+(document.body.dataset.parent||document.body.dataset.id)
  a.textContent='Open in reader';a.style.color='wheat'
  header.append('A work of speculative fiction / ',a)
  document.body.prepend(header)
}
