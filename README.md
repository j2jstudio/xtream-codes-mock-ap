# Xtream Codes Mock API Server on Cloudflare Workers

A lightweight mock server that simulates Xtream Codes API endpoints for IPTV application development and testing, deployed on Cloudflare Workers.

This project is intended for testing the Wizju IPTV Player (https://github.com/j2jstudio/wizju-iptv-player). The online player for live testing is available at https://wizju.com/iptv-online-player.

## Test Credentials

-   **Username**: `test_user`
-   **Password**: `test_pass`

## Quick Start

### Prerequisites

-   [Node.js](https://nodejs.org/) and [pnpm](https://pnpm.io/) installed.
-   A [Cloudflare account](https://dash.cloudflare.com/sign-up).
-   [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) installed and configured.

### Local Development

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/j2jstudio/xtream-codes-mock-api.git
    cd xtream-codes-mock-api
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

3.  **Run the development server:**
    ```bash
    pnpm dev
    ```
    The mock server will be running on `http://localhost:8787`.

### Deployment

To deploy the mock server to your Cloudflare account, run:

```bash
pnpm deploy
```

After deployment, Wrangler will provide you with the URL to your live worker.

## API Usage

You can use any IPTV client or testing tool (like Postman or Bruno) to interact with the API.

-   **Player API URL**: `https://<your-worker-url>/player_api.php`
-   **Username**: `test_user`
-   **Password**: `test_pass`

### Example cURL Commands

**Authenticate and get user info:**
```bash
curl "https://<your-worker-url>/player_api.php?username=test_user&password=test_pass"
```

**Get live stream categories:**
```bash
curl "https://<your-worker-url>/player_api.php?username=test_user&password=test_pass&action=get_live_categories"
```

**Get live streams:**
```bash
curl "https://<your-worker-url>/player_api.php?username=test_user&password=test_pass&action=get_live_streams"
```

## Demo 

```
https://xtream-codes-mock-api.wizju.com/player_api.php?username=test_user&password=test_pass
https://xtream-codes-mock-api.wizju.com/player_api.php?username=test_user&password=test_pass&action=get_live_categories
https://xtream-codes-mock-api.wizju.com/player_api.php?username=test_user&password=test_pass&action=get_live_streams
https://xtream-codes-mock-api.wizju.com/player_api.php?username=test_user&password=test_pass&action=get_live_streams&category_id=1
https://xtream-codes-mock-api.wizju.com/player_api.php?username=test_user&password=test_pass&action=get_vod_categories
https://xtream-codes-mock-api.wizju.com/player_api.php?username=test_user&password=test_pass&action=get_series_categories
https://xtream-codes-mock-api.wizju.com/player_api.php?username=test_user&password=test_pass&action=get_series
https://xtream-codes-mock-api.wizju.com/player_api.php?username=test_user&password=test_pass&action=get_series_info&series_id=1
```

## Acknowledgements

This project was inspired by the excellent work on [bsogulcan/xtream-codes-mock-server](https://github.com/bsogulcan/xtream-codes-mock-server). A big thank you to the original author for providing a great foundation.
