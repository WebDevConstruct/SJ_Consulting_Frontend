module.exports=[74499,a=>{"use strict";let b=(0,a.i(95445).f)();a.s(["f",0,async function(a){let c=b.from("announcements").select("*").eq("is_published",!0).order("created_at",{ascending:!1});a&&(c=c.eq("category",a));let{data:d,error:e}=await c;return e?(console.error("Error fetching announcements:",e),[]):d||[]}])}];

//# sourceMappingURL=src_lib_api_ts_18bv69ghd6n_s._.js.map