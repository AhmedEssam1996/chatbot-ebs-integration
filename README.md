# EBS Chatbot Backend

This is a Node.js (Express) application that acts as a backend for a chatbot. It can answer general questions using the Gemma (2B) model (via Ollama) and EBS-related questions by simulating EBS API calls.

## Project Structure:
```
nodejs-backend/
 ┣ app.js
 ┣ models/
 ┃ ┗ gemmaModel.js
 ┣ tools/
 ┃ ┗ ebsTool.js
 ┣ package.json
 ┗ package-lock.json
```

## Setup:
1. Ensure you have Node.js and npm installed.
2. Install Ollama.
3. **Pull the required models on your host machine:**
   ```bash
   ollama pull gemma:2b
   ```
   This is crucial as the Docker setup will mount your host's Ollama data directory.
4. Navigate to the `nodejs-backend` directory:
   ```bash
   cd "C:\Users\EL BOSTAN\Desktop\chat bot\nodejs-backend"
   ```
5. Install the required Node.js dependencies:
   ```bash
   npm install
   ```

## Running the Application:
The API will be available at `http://127.0.0.1:8001`. You can send POST requests to the `/ask` endpoint with a JSON body. It uses the `gemma:2b` model for general questions.

**Overriding EBS_TOKEN (Optional):**
You can override the default EBS token by setting the `EBS_TOKEN` environment variable. This is especially useful for production environments or when you need to use a different token without modifying the code.

For example, when running directly (though Docker Compose is recommended):
```bash
EBS_TOKEN="YOUR_SECURE_TOKEN" node app.js
```

When using Docker Compose, you can set it in your `docker-compose.yml` (under the `chatbot-backend` service's `environment` section).

**Examples:**
*   **EBS-related question:**
    ```json
    {"question": "What is my leave balance?"}
    ```
*   **General question (using Gemma 2B):**
    ```json
    {"question": "Tell me a fun fact about space."}
    ```

## Dockerization:

To run the entire application stack (Ollama and Chatbot Backend) using Docker Compose:

1.  **Ensure Docker Desktop is installed and running:** Make sure you have Docker Desktop installed and running with elevated privileges.

2.  **Ensure Ollama models are pulled on your host machine:** As instructed in the Setup section (Step 3), pull `gemma:2b` model using `ollama pull` on your host machine.

3.  **Navigate to the project root directory:** This is where `docker-compose.yml` is located.
    ```bash
    cd "C:\Users\EL BOSTAN\Desktop\chat bot"
    ```
4.  **Run Docker Compose:**
    ```bash
    docker compose up --build -d
    ```
    *   `up`: Starts the services defined in `docker-compose.yml`.
    *   `--build`: Rebuilds the `chatbot-backend` image if there are code changes.
    *   `-d`: Runs the containers in detached mode (in the background).

    **Note on Ollama Data Volume:** The `docker-compose.yml` directly mounts your host machine's Ollama data directory (`C:/Users/EL BOSTAN/.ollama`) into the `ollama-server` container. This means the models you pull on your host machine will be directly available to the Ollama container.

    The `OLLAMA_API_URL` in `nodejs-backend/models/gemmaModel.js` is configured to `http://ollama-server:11434/api/chat`, allowing the chatbot backend to communicate with the Ollama server within the Docker network.

5.  **Check Service Status (optional):**
    ```bash
    docker compose ps
    ```
    You should see both `ollama-server` and `chatbot-backend` running.

The API will be available at `http://127.0.0.1:8001` (or `http://localhost:8001`).

**To stop and remove the entire stack:**
```bash
docker compose down --volumes --remove-orphans
```