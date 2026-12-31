import { Config } from "@remotion/cli/config";
// Share the site's public folder so the shipped drum samples are available as static files.
Config.setPublicDir("../public");
Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");
