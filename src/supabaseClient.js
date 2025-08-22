import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://yskgzltscfghybvrisho.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlza2d6bHRzY2ZnaHlidnJpc2hvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2NTYyNTcsImV4cCI6MjA3MDIzMjI1N30.GiHMX9YIKXtH2LqLPHHRuV8DeJgis5AXXwz1unKrRVQ";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
