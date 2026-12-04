(()=>{"use strict";module.exports=[1164,a=>{return a.a(async(b,c)=>{try{var d=a.i(87924),e=a.i(38246),f=a.i(72131),g=a.i(46271),h=a.i(33540),i=a.i(24157),j=b([i]);[i]=j.then?(await j)():j,a.s(["BlogList",0,function(){let[a,b]=(0,f.useState)([]),[c,j]=(0,f.useState)(!0),[k,l]=(0,f.useState)("");(0,f.useEffect)(()=>{!async function(){let a=await (0,i.f)();b(a),j(!1)}()},[]);let m=(0,f.useMemo)(()=>{let b=k.trim().toLowerCase();return b?a.filter(a=>[a.title,a.subtext,a.summary??"",a.author_name??"",...a.tags??[]].join(" ").toLowerCase().includes(b)):a},[a,k]);return(0,d.jsx)("section",{className:"bg-paper dark:bg-ink",children:(0,d.jsxs)("div",{className:"container-content py-20 md:py-24",children:[(0,d.jsx)("div",{className:"h-[2px] w-14 bg-gold-metal"}),(0,d.jsx)("h1",{className:"mt-7 max-w-xl font-display text-[36px] leading-tight sm:text-[46px]",children:"Blog & performance"}),(0,d.jsx)("p",{className:"mt-5 max-w-lg text-[16px] leading-relaxed text-current/65",children:"What our departments are noticing, and how the platform has moved aspirants and undergraduates forward."}),(0,d.jsxs)("div",{className:"relative mt-10 max-w-md",children:[(0,d.jsx)(h.f,{className:"pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-current/40",strokeWidth:1.8}),(0,d.jsx)("input",{type:"search",value:k,onChange:a=>l(a.target.value),placeholder:"Search articles","aria-label":"Search blog posts",className:"focus-gold w-full rounded-sm border border-paper-line bg-paper py-3 pl-11 pr-4 text-[14.5px] text-current placeholder:text-current/40 dark:border-ink-line dark:bg-ink-surface"})]}),c?(0,d.jsx)("div",{className:"mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",children:[0,1,2].map(a=>(0,d.jsx)("div",{className:"h-80 animate-pulse rounded-sm border border-paper-line bg-paper-soft dark:border-ink-line dark:bg-ink-surface"},a))}):0===m.length?(0,d.jsx)("p",{className:"mt-16 text-[15px] text-current/55",children:0===a.length?"No published articles are available yet.":`No articles match “${k}”. Try a different search term.`}):(0,d.jsx)("div",{className:"mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",children:m.map((a,b)=>{var c;return(0,d.jsx)(g.f.article,{initial:{opacity:0,y:20},animate:{opacity:1,y:0},transition:{duration:.4,delay:b%3*.08},className:"group flex flex-col rounded-sm border border-paper-line bg-paper-soft p-7 transition-colors hover:border-gold-400/60 dark:border-ink-line dark:bg-ink-surface",children:(0,d.jsxs)(e.default,{href:`/blog/${a.slug}`,className:"flex flex-1 flex-col",children:[(0,d.jsx)("div",{className:"aspect-[16/10] w-full overflow-hidden rounded-sm border border-paper-line bg-paper dark:border-ink-line dark:bg-ink",children:a.cover_image_url?(0,d.jsx)("img",{src:a.cover_image_url,alt:a.cover_image_alt??a.title,className:"h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"}):(0,d.jsx)("div",{className:"flex h-full w-full items-center justify-center text-xs text-current/35",children:"SJ Consulting"})}),(0,d.jsx)("span",{className:"mt-5 text-[12.5px] text-current/45",children:(c=a.published_at)?new Date(c).toLocaleDateString("en-NG",{day:"numeric",month:"long",year:"numeric"}):"Unpublished"}),(0,d.jsx)("h2",{className:"mt-2 font-display text-[19px] leading-snug transition-colors group-hover:text-gold-600 dark:group-hover:text-gold-300",children:a.title}),(0,d.jsx)("p",{className:"mt-3 text-[14px] leading-relaxed text-current/60",children:a.summary??a.subtext}),a.tags.length>0?(0,d.jsx)("div",{className:"mt-4 flex flex-wrap gap-2",children:a.tags.slice(0,3).map(a=>(0,d.jsx)("span",{className:"rounded-full border border-paper-line px-3 py-1 text-[11px] uppercase tracking-wide text-current/55 dark:border-ink-line",children:a},a))}):null,(0,d.jsx)("span",{className:"mt-5 text-sm font-semibold\r\n\n                   text-gold-700 transition-colors group-hover:text-gold-600 dark:text-gold-300",children:"Read article →"})]})},a.id)})})]})})}]),c()}catch(a){c(a)}},!1)},24157,a=>{return a.a(async(b,c)=>{try{var d=a.i(9701);let b=await (async()=>(0,d.f)("https://vudtyvykaujgyzgtymnz.supabase.co","sb_publishable_W32Kq-hIf7z4tnmWzpBfvQ_8qMopnz0"))(),e=`
  id,
  slug,
  title,
  subtext,
  summary,
  cover_image_url,
  cover_image_alt,
  author_name,
  reading_time_minutes,
  tags,
  is_published,
  published_at,
  created_at,
  updated_at,
  blog_blocks (
    id,
    blog_id,
    position,
    block_type,
    heading,
    text,
    image_url,
    image_alt,
    image_caption,
    list_items,
    created_at,
    updated_at
  )
`;a.s(["f",0,async function(){let{data:a,error:c}=await b.from("blogs").select(e).eq("is_published",!0).order("published_at",{ascending:!1,nullsFirst:!1}).order("position",{ascending:!0,referencedTable:"blog_blocks"});return c?(console.error("Error fetching published blogs:",c),[]):a??[]}]),c()}catch(a){c(a)}},!0)}];})()

//# sourceMappingURL=src_0bg2kya9e2e0w._.js.map