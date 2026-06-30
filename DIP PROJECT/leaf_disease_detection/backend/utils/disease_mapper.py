"""
Disease-to-Treatment Mapping System
Maps detected diseases to recommended treatments and pesticides
"""

import json
from typing import Dict, List, Optional
from config import DISEASE_TREATMENTS
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class DiseaseMapper:
    """Map diseases to treatments and recommendations"""
    
    def __init__(self, treatments_dict=None):
        """
        Initialize disease mapper
        
        Args:
            treatments_dict: Dictionary mapping diseases to treatments
        """
        self.treatments = treatments_dict or DISEASE_TREATMENTS
    
    def get_treatment(self, disease_name: str) -> Optional[Dict]:
        """
        Get treatment information for a disease
        
        Args:
            disease_name: Name of the detected disease
            
        Returns:
            Dictionary with treatments, severity, and action
        """
        # Normalize disease name
        normalized_name = None
        for key in self.treatments.keys():
            if key.lower() == disease_name.lower():
                normalized_name = key
                break
        
        if normalized_name is None:
            logger.warning(f"Disease not found: {disease_name}")
            return self._get_unknown_treatment()
        
        treatment_info = self.treatments[normalized_name]
        logger.info(f"Treatment retrieved for: {normalized_name}")
        return treatment_info
    
    def get_all_diseases(self) -> List[str]:
        """Get list of all known diseases"""
        return list(self.treatments.keys())
    
    def _get_unknown_treatment(self) -> Dict:
        """Get default treatment for unknown diseases"""
        return {
            'treatments': ['Consult a plant disease specialist', 'Take samples for lab testing'],
            'severity': 'Unknown',
            'action': 'Further investigation required'
        }
    
    def generate_recommendation(self, disease_name: str, confidence: float) -> Dict:
        """
        Generate comprehensive treatment recommendation
        
        Args:
            disease_name: Detected disease name
            confidence: Confidence score of prediction
            
        Returns:
            Detailed recommendation dictionary
        """
        treatment = self.get_treatment(disease_name)
        
        recommendation = {
            'disease': disease_name,
            'confidence': round(confidence, 4),
            'severity': treatment.get('severity', 'Unknown'),
            'immediate_action': treatment.get('action', 'Consult specialist'),
            'recommended_treatments': treatment.get('treatments', []),
            'urgency': self._calculate_urgency(treatment.get('severity', 'Unknown'), confidence),
            'additional_tips': self._get_additional_tips(disease_name)
        }
        
        return recommendation
    
    def _calculate_urgency(self, severity: str, confidence: float) -> str:
        """Calculate urgency level based on severity and confidence"""
        severity_mapping = {
            'None': 'Low',
            'Medium': 'Medium',
            'High': 'High',
            'Critical': 'Critical'
        }
        
        base_urgency = severity_mapping.get(severity, 'Medium')
        
        # Increase urgency if confidence is high
        if confidence > 0.9 and base_urgency == 'Medium':
            return 'High'
        elif confidence > 0.85 and base_urgency == 'High':
            return 'Critical'
        
        return base_urgency
    
    def _get_additional_tips(self, disease_name: str) -> List[str]:
        """Get disease-specific prevention and management tips"""
        tips_mapping = {
            'Healthy': [
                'Maintain proper watering schedule',
                'Ensure good air circulation',
                'Regular inspection for early signs of disease',
                'Keep tools sanitized'
            ],
            'Powdery Mildew': [
                'Increase air circulation to reduce humidity',
                'Remove affected leaves promptly',
                'Apply treatment early in the morning or late evening',
                'Repeat applications every 7-10 days'
            ],
            'Leaf Spot': [
                'Remove infected leaves to prevent spread',
                'Avoid overhead watering',
                'Space plants properly for air flow',
                'Dispose of infected leaves in sealed bags'
            ],
            'Rust': [
                'Remove heavily infected leaves',
                'Improve ventilation and reduce humidity',
                'Avoid working with wet plants',
                'Apply preventive fungicide in spring'
            ],
            'Blight': [
                'This is a serious disease requiring urgent action',
                'Remove and destroy infected plant parts',
                'Consider removing entire plant if severely affected',
                'Disinfect tools after use'
            ],
            'Anthracnose': [
                'Prune dead branches and leaves',
                'Improve surface drainage',
                'Mulch around base to reduce soil splash',
                'Apply fungicide during wet periods'
            ],
            'Mosaic Virus': [
                'No chemical cure exists - prevention is key',
                'Remove infected plants to prevent spread to neighbors',
                'Control aphids that spread the virus',
                'Use disease-resistant plant varieties'
            ]
        }
        
        return tips_mapping.get(disease_name, [
            'Monitor plant health regularly',
            'Maintain proper plant care practices'
        ])
    
    def export_recommendation(self, recommendation: Dict, format='json') -> str:
        """
        Export recommendation in different formats
        
        Args:
            recommendation: Recommendation dictionary
            format: 'json', 'text', or 'html'
            
        Returns:
            Formatted recommendation string
        """
        if format == 'json':
            return json.dumps(recommendation, indent=2)
        elif format == 'text':
            return self._format_as_text(recommendation)
        elif format == 'html':
            return self._format_as_html(recommendation)
        else:
            return json.dumps(recommendation, indent=2)
    
    def _format_as_text(self, recommendation: Dict) -> str:
        """Format recommendation as plain text"""
        text = f"""
Disease Detection Report
========================
Disease: {recommendation['disease']}
Confidence: {recommendation['confidence']:.2%}
Severity: {recommendation['severity']}
Urgency: {recommendation['urgency']}

Immediate Action:
{recommendation['immediate_action']}

Recommended Treatments:
"""
        for i, treatment in enumerate(recommendation['recommended_treatments'], 1):
            text += f"{i}. {treatment}\n"
        
        text += "\nAdditional Tips:\n"
        for tip in recommendation['additional_tips']:
            text += f"• {tip}\n"
        
        return text
    
    def _format_as_html(self, recommendation: Dict) -> str:
        """Format recommendation as HTML"""
        severity_color = {
            'None': 'green',
            'Medium': 'yellow',
            'High': 'orange',
            'Critical': 'red',
            'Unknown': 'gray'
        }
        
        color = severity_color.get(recommendation['severity'], 'gray')
        
        html = f"""
<div class="disease-report">
    <h2>Disease Detection Report</h2>
    <div class="report-item">
        <strong>Disease:</strong> {recommendation['disease']}
    </div>
    <div class="report-item">
        <strong>Confidence:</strong> {recommendation['confidence']:.2%}
    </div>
    <div class="report-item">
        <strong>Severity:</strong> <span style="color: {color};">{recommendation['severity']}</span>
    </div>
    <div class="report-item">
        <strong>Urgency:</strong> {recommendation['urgency']}
    </div>
    <div class="report-section">
        <h3>Immediate Action</h3>
        <p>{recommendation['immediate_action']}</p>
    </div>
    <div class="report-section">
        <h3>Recommended Treatments</h3>
        <ul>
"""
        for treatment in recommendation['recommended_treatments']:
            html += f"            <li>{treatment}</li>\n"
        
        html += """        </ul>
    </div>
    <div class="report-section">
        <h3>Additional Tips</h3>
        <ul>
"""
        for tip in recommendation['additional_tips']:
            html += f"            <li>{tip}</li>\n"
        
        html += """        </ul>
    </div>
</div>
"""
        return html


class TreatmentDatabase:
    """Manage treatment database"""
    
    def __init__(self, filepath=None):
        """Initialize treatment database"""
        self.filepath = filepath
        self.treatments = DISEASE_TREATMENTS.copy()
    
    def add_treatment(self, disease_name: str, treatment_info: Dict) -> bool:
        """Add new disease treatment"""
        try:
            self.treatments[disease_name] = treatment_info
            logger.info(f"Treatment added for: {disease_name}")
            return True
        except Exception as e:
            logger.error(f"Error adding treatment: {e}")
            return False
    
    def update_treatment(self, disease_name: str, treatment_info: Dict) -> bool:
        """Update existing disease treatment"""
        try:
            if disease_name in self.treatments:
                self.treatments[disease_name].update(treatment_info)
                logger.info(f"Treatment updated for: {disease_name}")
                return True
            else:
                logger.warning(f"Treatment not found for: {disease_name}")
                return False
        except Exception as e:
            logger.error(f"Error updating treatment: {e}")
            return False
    
    def get_treatment(self, disease_name: str) -> Optional[Dict]:
        """Get treatment for disease"""
        return self.treatments.get(disease_name)
    
    def save_to_file(self, filepath: str) -> bool:
        """Save treatment database to JSON file"""
        try:
            with open(filepath, 'w') as f:
                json.dump(self.treatments, f, indent=2)
            logger.info(f"Treatment database saved to: {filepath}")
            return True
        except Exception as e:
            logger.error(f"Error saving treatment database: {e}")
            return False
    
    def load_from_file(self, filepath: str) -> bool:
        """Load treatment database from JSON file"""
        try:
            with open(filepath, 'r') as f:
                self.treatments = json.load(f)
            logger.info(f"Treatment database loaded from: {filepath}")
            return True
        except Exception as e:
            logger.error(f"Error loading treatment database: {e}")
            return False


if __name__ == "__main__":
    # Example usage
    mapper = DiseaseMapper()
    
    # Generate recommendation for detected disease
    recommendation = mapper.generate_recommendation("Powdery Mildew", 0.92)
    
    print("=== Text Format ===")
    print(mapper.export_recommendation(recommendation, format='text'))
    
    print("\n=== JSON Format ===")
    print(mapper.export_recommendation(recommendation, format='json'))
