import requests
import os

def calculator(expression: str) -> str:
    try:
        result = eval(expression)
        return f"Result: {result}"
    except Exception as e:
        return f"Error: {str(e)}"
    
def get_weather(city: str) -> str:
    api_key = os.getenv("WEATHER_API_KEY")

    if not api_key:
        return "Weather API key not found"

    url = f"http://api.weatherapi.com/v1/current.json?key={api_key}&q={city}"

    try:
        response = requests.get(url)
        data = response.json()

        if "error" in data:
            return f"Error: {data['error']['message']}"

        temp = data["current"]["temp_c"]
        condition = data["current"]["condition"]["text"]

        return f"Weather in {city.title()}: {temp}°C, {condition}"

    except Exception:
        return "Weather service error"