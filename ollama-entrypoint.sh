#!/bin/sh

echo "Pulling gemma:2b..."
ollama pull gemma:2b

echo "Pulling mistral..."
ollama pull mistral

echo "Starting Ollama server..."
exec ollama serve
