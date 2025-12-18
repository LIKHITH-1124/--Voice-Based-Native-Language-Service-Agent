import json

SCHEMES_DB = {
    "PM Kisan Samman Nidhi": {
        "description": "Income support of Rs 6000 per year for farmers.",
        "criteria": {
            "occupation": "farmer",
            "land_ownership": True
        }
    },
    "Ayushman Bharat": {
        "description": "Health insurance coverage of up to 5 lakhs per family.",
        "criteria": {
            "income_limit": 500000 
        }
    },
    "Ration Card Scheme": {
        "description": "Subsidized food grains for low-income families.",
        "criteria": {
            "income_limit": 200000
        }
    }
}

def list_all_schemes():
    """Returns a list of all available government schemes."""
    return list(SCHEMES_DB.keys())

def get_scheme_details(scheme_name: str):
    """Returns details and eligibility criteria for a specific scheme."""
    scheme = SCHEMES_DB.get(scheme_name)
    if scheme:
        return json.dumps(scheme)
    return "Scheme not found."

def check_eligibility(scheme_name: str, user_attributes: dict):
    """
    Checks if a user is eligible for a scheme.
    user_attributes should include 'age', 'income', 'occupation', 'land_ownership' (bool).
    """
    scheme = SCHEMES_DB.get(scheme_name)
    if not scheme:
        return "Scheme not found."
    
    criteria = scheme["criteria"]
    reasons = []
    eligible = True
    
    if "occupation" in criteria and user_attributes.get("occupation", "").lower() != criteria["occupation"]:
        eligible = False
        reasons.append(f"Occupation must be {criteria['occupation']}")
        
    if "land_ownership" in criteria and user_attributes.get("land_ownership") != criteria["land_ownership"]:
        eligible = False
        reasons.append("Must own land")
        
    if "income_limit" in criteria and int(user_attributes.get("income", 0)) > criteria["income_limit"]:
        eligible = False
        reasons.append(f"Income must be less than {criteria['income_limit']}")
        
    if eligible:
        return "Eligible"
    else:
        return f"Not Eligible. Reasons: {', '.join(reasons)}"
