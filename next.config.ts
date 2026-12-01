import type { NextConfig } from "next";


const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "vudtyvykaujgyzgtymnz.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/announcement-images/**",
      },
      {
        protocol: "https",
        hostname: "vudtyvykaujgyzgtymnz.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/avatars/**",
      },

{
  protocol : "https",
  hostname : "vudtyvykaujgyzgtymnz.supabase.co",
  port : "",
  pathname : "/storage/v1/object/public/course-documents/**"
}
    ],
  },
};


export default nextConfig;