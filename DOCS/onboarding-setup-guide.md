# Onboarding setup & Production Tunnels Guide 🚀🔧

This onboarding manual provides a step-by-step layout on how to run this premium personal finance app locally on Expo Go, compile and boot your local PostgreSQL/Deno Edge environments, and expose your laptop's **Gemma 3** AI securely to the web using **ngrok** so you can use AI live on your phone anywhere in the world!

---

## 1. Local Development Quickstart

Follow these exact steps to start the application in your home development environment:

### Step A: Start Ollama with local network sharing
Open a terminal on your Mac and run:
```bash
OLLAMA_HOST=0.0.0.0 ollama serve
```
*(Launching with `OLLAMA_HOST=0.0.0.0` is essential! By default, Ollama only listens on `127.0.0.1` (localhost), which prevents Docker containers or your mobile phone on Wi-Fi from reaching it. This command binds Ollama to all network interfaces).*

### Step B: Start Supabase Docker environment
1. Ensure your **Docker Desktop** app is running.
2. Inside your project folder, run:
   ```bash
   supabase start
   ```
   *(This boots up your local PostgreSQL database, local Auth servers, local Storage Buckets, and compiling the Edge Functions).*
   *Note: If you just created a new Edge function (like `ai-chat`), run `supabase stop` first, then `supabase start` so that Supabase Gateway registers the new route.*

### Step C: Verify your Local IP & `.env` configuration
1. Determine your computer's local Wi-Fi IP address (e.g. `192.168.4.131`).
2. Open `.env` in the root of the project and set:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=http://192.168.4.131:54321
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_local_anon_key_here
   ```

### Step D: Boot Metro Bundler & Scan QR Code
1. Ensure your physical phone and Mac are connected to the **same Wi-Fi network**.
2. Run the Expo project:
   ```bash
   npm run start
   ```
3. Scan the printed QR code using the **Expo Go** app on your phone.

---

## 2. Exposing Gemma 3 securely to the web via ngrok

When you compile your app and send it live, or use your phone outside your home Wi-Fi network (on cellular LTE/5G), your phone can no longer reach your laptop's local IP address or `host.docker.internal`.

To keep your AI 100% free and run it entirely on your Mac Mini's M4 GPU, you can expose your laptop's Ollama port safely to the web using a tunnel!

### Step 1: Install ngrok on your Mac
If you don't have ngrok installed, run:
```bash
brew install ngrok/ngrok/ngrok
```
Create a free account on [ngrok.com](https://ngrok.com) to retrieve your auth token.

### Step 2: Establish the tunnel to Ollama
With Ollama running locally, open a new terminal window and start a secure tunnel to Ollama's port `11434`:
```bash
ngrok http 11434
```

Ngrok will print a secure, forwarding URL that looks like:
👉 `https://a1b2-34-56-78.ngrok-free.app`

### Step 3: Configure Supabase to use the tunnel
Now, tell your local or cloud Supabase Edge Functions to talk to the tunnel URL instead of `host.docker.internal`!
Open your terminal and configure your Supabase local secrets (or do it inside the Supabase cloud dashboard):
```bash
supabase secrets set OLLAMA_URL=https://a1b2-34-56-78.ngrok-free.app/api/generate
```

That's it! 
* Your local Deno Edge function now routes all AI processing requests safely through the HTTPS tunnel to your home Mac Mini.
* You can leave your Mac Mini at home, walk outside, open the finance app on your phone via cellular data, and **Gemma 3 will reply instantly from your living room!**

---

## 3. Alternative: Exposing via Cloudflare Tunnels (Zero-Cost Static URLs)

If you want a tunnel URL that remains static (never changes when ngrok restarts), you can use **Cloudflare Tunnels** for free:

1. Install Cloudflare tunnel daemon:
   ```bash
   brew install cloudflare/cloudflare/cloudflared
   ```
2. Authenticate cloudflared:
   ```bash
   cloudflared tunnel login
   ```
3. Create a tunnel:
   ```bash
   cloudflared tunnel create finance-ollama
   ```
4. Map the tunnel to your custom domain/subdomain:
   ```bash
   cloudflared tunnel route dns finance-ollama ollama.yourdomain.com
   ```
5. Run the tunnel mapping to your local Ollama port:
   ```bash
   cloudflared tunnel run --url http://localhost:11434 finance-ollama
   ```
6. Update your Edge Function secrets to use your subdomain:
   ```bash
   supabase secrets set OLLAMA_URL=https://ollama.yourdomain.com/api/generate
   ```
