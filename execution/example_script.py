import os
import json
from dotenv import load_dotenv

# Carregar variáveis de ambiente
load_dotenv()

def execute():
    """
    Função principal de execução.
    """
    print("Iniciando execução determinística...")
    
    # Exemplo de uso de variável de ambiente
    api_key = os.getenv("API_KEY")
    
    if not api_key:
        print("Aviso: API_KEY não encontrada no .env")
    
    # Simulação de lógica
    data = {"status": "sucesso", "mensagem": "Script de exemplo executado."}
    
    # Salvar em .tmp
    os.makedirs(".tmp", exist_ok=True)
    with open(".tmp/resultado_exemplo.json", "w") as f:
        json.dump(data, f)
    
    print("Execução finalizada. Resultado salvo em .tmp/resultado_exemplo.json")

if __name__ == "__main__":
    execute()
