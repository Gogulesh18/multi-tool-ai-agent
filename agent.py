import re
from tools import calculator, get_weather
from langchain_groq import ChatGroq
from dotenv import load_dotenv

# Load environment
load_dotenv()

# Initialize LLM
llm = ChatGroq(model_name="llama-3.1-8b-instant")

def split_tasks(user_input: str):
    parts = user_input.lower().split("and")
    return [part.strip() for part in parts]

# 🔧 Extract math expression
def extract_math_expression(text: str) -> str:
    expression = re.findall(r"[0-9+\-*/().]+", text)
    return "".join(expression)


# 🔧 Extract city
def extract_city(text: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z ]", "", text)
    words = cleaned.lower().split()
    return words[-1] if words else ""


# 🧠 Decide tool (with retry)
def decide_tool(user_input: str):
    for _ in range(2):  # retry twice
        try:
            prompt = f"""
            You are an AI agent.

            Available tools:
            - calculator → for math problems
            - weather → for weather queries

            RULES:
            - Choose ONLY ONE tool
            - Be precise
            - If unsure, return "none"

            User input: "{user_input}"

            Format:
            Thought: short reasoning
            Action: calculator OR weather OR none
            """

            response = llm.invoke(prompt).content
            return response

        except Exception:
            continue

    return "Action: none"


# 🔧 Parse action safely
def parse_action(response: str) -> str:
    lines = response.split("\n")

    for line in lines:
        if "Action:" in line:
            action = line.split("Action:")[-1].strip().lower()

            # 🚫 Handle multiple tools
            if "," in action:
                action = action.split(",")[0].strip()

            return action

    return "none"


# 🚀 Main agent logic
def run_agent(user_input: str):
    final_answer = ""

    tasks = split_tasks(user_input)

    for task in tasks:
        used_tools = set()

        for step in range(2):  # per task

            decision = decide_tool(task)

            tool = parse_action(decision)

            if tool in used_tools:
                break

            # 🧮 Calculator
            if tool == "calculator":
                expression = extract_math_expression(task)

                if not expression:
                    final_answer += "Could not extract math expression.\n"
                    break

                try:
                    result = calculator(expression)
                except Exception:
                    result = "Calculator failed"

                final_answer += f"✔ {result}\n"
                used_tools.add("calculator")
                break  # move to next task

            # 🌦 Weather
            elif tool == "weather":
                city = extract_city(task)

                if not city:
                    final_answer += "Could not extract city.\n"
                    break

                try:
                    result = get_weather(city)
                except Exception:
                    result = "Weather service unavailable"

                final_answer += f"✔ {result}\n"
                used_tools.add("weather")
                break  # move to next task

            else:
                try:
                    response = llm.invoke(f"""
                        Answer clearly and concisely:

                        {task}
                        """).content
                except Exception:
                    response = "LLM failed"

                final_answer += response + "\n"
                break

    return final_answer.strip()

# ▶️ Run Agent
if __name__ == "__main__":
    while True:
        query = input("Ask something: ")
        print(run_agent(query))