module.exports=[(()=>{"use strict";return[19673,a=>{let b;var c=a.i(45618),d=a.i(29204),e=a.i(84019),f=a.i(52063),g=a.i(19984),h=a.i(48524);a.s(["f",0,function(a,i,j){(0,h.f)();let k=j?.isSingleton===!0||(!j||!("isSingleton"in j))&&(0,e.F)();if(k&&b)return b;if(!a||!i)throw Error(`@supabase/ssr: Your project's URL and API key are required to create a Supabase client!

Check your Supabase project's API settings to find these values

https://supabase.com/dashboard/project/_/settings/api`);j?.auth?.storage&&(0,g.f)("@supabase/ssr: createBrowserClient always manages the session via cookies, so the `auth.storage` option you passed is ignored. If you don't need the session to be readable on the server, use @supabase/supabase-js's createClient directly with your own `storage` instead.");let{storage:l}=(0,d.s)({...j,cookieEncoding:j?.cookieEncoding??"base64url"},!1),m=(0,c.f)(a,i,{...j,global:{...j?.global,headers:{...j?.global?.headers,"X-Client-Info":`supabase-ssr/${f.f} createBrowserClient`}},auth:{...j?.auth,...j?.cookieOptions?.name?{storageKey:j.cookieOptions.name}:null,flowType:"pkce",autoRefreshToken:j?.auth?.autoRefreshToken??(0,e.F)(),detectSessionInUrl:j?.auth?.detectSessionInUrl??(0,e.F)(),persistSession:j?.auth?.persistSession??!0,storage:l,...j?.cookies&&"encode"in j.cookies&&"tokens-only"===j.cookies.encode?{userStorage:j?.auth?.userStorage??((0,e.F)()?window.localStorage:(0,e.I)())}:null}});return k&&(b=m),m}])},67932,a=>{return a.a(async(b,c)=>{try{var d=a.i(7997),e=a.i(95936);a.i(70396);var f=a.i(73727),g=a.i(79470),h=b([g]);[g]=h.then?(await h)():h,a.s(["default",0,async function({params:a}){var b;let{slug:c}=await a,h=await (0,g.f)(c);return h||(0,f.notFound)(),(0,d.jsx)("article",{className:"bg-paper dark:bg-ink",children:(0,d.jsxs)("div",{className:"container-content py-16 md:py-20",children:[(0,d.jsx)(e.default,{href:"/blog",className:"inline-block text-sm font-semibold text-gold-700 hover:underline dark:text-gold-300",children:"← Back to blog"}),(0,d.jsxs)("header",{className:"mt-8 max-w-3xl",children:[(0,d.jsxs)("div",{className:"flex flex-wrap items-center gap-3 text-[12.5px] text-current/45",children:[(0,d.jsx)("span",{children:(b=h.published_at)?new Date(b).toLocaleDateString("en-NG",{day:"numeric",month:"long",year:"numeric"}):""}),h.author_name?(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)("span",{children:"·"}),(0,d.jsxs)("span",{children:["By ",h.author_name]})]}):null,h.reading_time_minutes?(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)("span",{children:"·"}),(0,d.jsxs)("span",{children:[h.reading_time_minutes," min read"]})]}):null]}),(0,d.jsx)("h1",{className:"mt-4 font-display text-[38px] leading-tight sm:text-[52px]",children:h.title}),(0,d.jsx)("p",{className:"mt-5 text-[17px] leading-relaxed text-current/65",children:h.subtext}),h.tags.length>0?(0,d.jsx)("div",{className:"mt-6 flex flex-wrap gap-2",children:h.tags.map(a=>(0,d.jsx)("span",{className:"rounded-full border border-paper-line px-3 py-1 text-[11px] uppercase tracking-wide text-current/55 dark:border-ink-line",children:a},a))}):null]}),h.cover_image_url?(0,d.jsxs)("figure",{className:"mt-12",children:[(0,d.jsx)("div",{className:"overflow-hidden rounded-sm border border-paper-line dark:border-ink-line",children:(0,d.jsx)("img",{src:h.cover_image_url,alt:h.cover_image_alt??h.title,className:"aspect-[16/9] w-full object-cover"})}),h.cover_image_alt?(0,d.jsx)("figcaption",{className:"mt-3 text-sm text-current/45",children:h.cover_image_alt}):null]}):null,(0,d.jsx)("div",{className:"mx-auto mt-14 max-w-3xl space-y-8",children:h.blog_blocks.map(a=>{switch(a.block_type){case"heading":return(0,d.jsx)("h2",{className:"font-display text-[28px] leading-snug sm:text-[34px]",children:a.heading},a.id);case"subheading":return(0,d.jsx)("h3",{className:"font-display text-[22px] leading-snug sm:text-[26px]",children:a.heading},a.id);case"paragraph":return(0,d.jsx)("p",{className:"text-[16.5px] leading-relaxed text-current/75",children:a.text},a.id);case"image":return(0,d.jsxs)("figure",{className:"my-10",children:[(0,d.jsx)("div",{className:"overflow-hidden rounded-sm border border-paper-line dark:border-ink-line",children:(0,d.jsx)("img",{src:a.image_url??"",alt:a.image_alt??"",className:"w-full object-cover"})}),a.image_caption?(0,d.jsx)("figcaption",{className:"mt-3 text-sm text-current/45",children:a.image_caption}):null]},a.id);case"quote":return(0,d.jsx)("blockquote",{className:"border-l-4 border-gold-metal pl-5 font-display text-[22px] leading-snug text-current/80",children:a.text},a.id);case"list":return(0,d.jsx)("ul",{className:"space-y-3 text-[16.5px] leading-relaxed text-current/75",children:(a.list_items??[]).map((b,c)=>(0,d.jsxs)("li",{className:"flex gap-3",children:[(0,d.jsx)("span",{className:"mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-metal"}),(0,d.jsx)("span",{children:b})]},`${a.id}-${c}`))},a.id);default:return null}})})]})})}]),c()}catch(a){c(a)}},!1)},79470,a=>{return a.a(async(b,c)=>{try{var d=a.i(19673);let b=await (async()=>(0,d.f)("https://vudtyvykaujgyzgtymnz.supabase.co","sb_publishable_W32Kq-hIf7z4tnmWzpBfvQ_8qMopnz0"))(),e=`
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
`;a.s(["f",0,async function(a){try{let{data:c,error:d}=await b.from("blogs").select(e).eq("slug",a).eq("is_published",!0).order("position",{ascending:!0,referencedTable:"blog_blocks"}).maybeSingle();if(d)return console.error("Error fetching blog:",d),null;return c??null}catch(a){return console.error("Error fetching blog:",a),null}}]),c()}catch(a){c(a)}},!0)}]})(),7014,function(a){a.n(a.i(67932))}];

//# sourceMappingURL=_0egfjuukten_x._.js.map