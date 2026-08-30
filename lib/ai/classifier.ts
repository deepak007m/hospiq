import { ClassificationResult, Priority } from '../types/database';

// ===== KEYWORD RULES ENGINE =====

interface CategoryRule {
    category: string;
    subcategory: string;
    department: string;
    priority: Priority;
    keywords: string[];
    contextKeywords?: string[];
    priorityOverrideKeywords?: { keywords: string[]; priority: Priority }[];
}

const CLASSIFICATION_RULES: CategoryRule[] = [
    // === MAINTENANCE ===
    {
        category: 'Maintenance',
        subcategory: 'Air Conditioning',
        department: 'Maintenance',
        priority: 'HIGH',
        keywords: ['ac', 'air conditioning', 'a/c', 'aircon', 'cooling', 'air conditioner', 'hvac', 'not cooling', 'not working ac'],
        contextKeywords: ['hot', 'heat', 'warm', 'temperature', 'stuffy'],
    },
    {
        category: 'Maintenance',
        subcategory: 'Heating',
        department: 'Maintenance',
        priority: 'HIGH',
        keywords: ['heater', 'heating', 'heat not working', 'cold room', 'radiator'],
        contextKeywords: ['cold', 'freezing', 'warm up'],
    },
    {
        category: 'Maintenance',
        subcategory: 'Plumbing',
        department: 'Maintenance',
        priority: 'HIGH',
        keywords: ['hot water', 'no water', 'water not working', 'faucet', 'tap', 'shower not working', 'shower broken', 'no hot water'],
        priorityOverrideKeywords: [
            { keywords: ['leaking', 'leak', 'flooding', 'water everywhere', 'overflow'], priority: 'CRITICAL' },
        ],
    },
    {
        category: 'Maintenance',
        subcategory: 'Toilet',
        department: 'Maintenance',
        priority: 'HIGH',
        keywords: ['toilet', 'flush', 'not flushing', 'toilet broken', 'sewage', 'clogged'],
        priorityOverrideKeywords: [
            { keywords: ['overflow', 'flooded', 'flooding'], priority: 'CRITICAL' },
        ],
    },
    {
        category: 'Maintenance',
        subcategory: 'Electrical',
        department: 'Maintenance',
        priority: 'HIGH',
        keywords: ['electricity', 'power', 'lights not working', 'light broken', 'power outage', 'socket', 'outlet', 'switch broken', 'no power', 'tv not working'],
        priorityOverrideKeywords: [
            { keywords: ['sparks', 'burning smell', 'smoke', 'shock', 'electric shock', 'fire'], priority: 'CRITICAL' },
        ],
    },
    {
        category: 'Maintenance',
        subcategory: 'Door & Lock',
        department: 'Maintenance',
        priority: 'HIGH',
        keywords: ['door not working', 'lock broken', 'key card', 'keycard not working', 'cant open', 'locked out', 'door wont open', 'room lock'],
    },
    {
        category: 'Maintenance',
        subcategory: 'WiFi & Internet',
        department: 'Maintenance',
        priority: 'MEDIUM',
        keywords: ['wifi', 'internet', 'wi-fi', 'network', 'no internet', 'slow internet', 'connection'],
    },
    {
        category: 'Maintenance',
        subcategory: 'General Repair',
        department: 'Maintenance',
        priority: 'MEDIUM',
        keywords: ['broken', 'damaged', 'not working', 'repair', 'fix', 'maintenance'],
    },

    // === HOUSEKEEPING ===
    {
        category: 'Housekeeping',
        subcategory: 'Room Cleaning',
        department: 'Housekeeping',
        priority: 'MEDIUM',
        keywords: ['clean room', 'room cleaning', 'housekeeping', 'dirty room', 'room needs cleaning', 'clean my room'],
    },
    {
        category: 'Housekeeping',
        subcategory: 'Towels',
        department: 'Housekeeping',
        priority: 'LOW',
        keywords: ['towel', 'towels', 'extra towel', 'need towels', 'more towels', 'bath towel', 'hand towel'],
    },
    {
        category: 'Housekeeping',
        subcategory: 'Bedding',
        department: 'Housekeeping',
        priority: 'MEDIUM',
        keywords: ['bed sheets', 'bedding', 'pillowcase', 'blanket', 'pillow', 'extra pillow', 'change sheets', 'linen'],
    },
    {
        category: 'Housekeeping',
        subcategory: 'Toiletries',
        department: 'Housekeeping',
        priority: 'LOW',
        keywords: ['toiletries', 'shampoo', 'soap', 'toothbrush', 'toothpaste', 'conditioner', 'body wash', 'amenities'],
    },
    {
        category: 'Housekeeping',
        subcategory: 'Minibar',
        department: 'Housekeeping',
        priority: 'LOW',
        keywords: ['minibar', 'mini bar', 'refill', 'snacks', 'water bottles'],
    },

    // === ROOM SERVICE ===
    {
        category: 'Room Service',
        subcategory: 'Food Order',
        department: 'Room Service',
        priority: 'MEDIUM',
        keywords: ['room service', 'food', 'order food', 'meal', 'breakfast', 'lunch', 'dinner', 'eat', 'hungry', 'snack', 'burger', 'pizza', 'sandwich'],
    },
    {
        category: 'Room Service',
        subcategory: 'Beverage',
        department: 'Room Service',
        priority: 'LOW',
        keywords: ['tea', 'coffee', 'drink', 'juice', 'water', 'beverage', 'chai', 'masala chai', 'cold drink'],
    },

    // === RESTAURANT ===
    {
        category: 'Restaurant',
        subcategory: 'Reservation',
        department: 'Restaurant',
        priority: 'LOW',
        keywords: ['restaurant booking', 'table reservation', 'dinner reservation', 'lunch reservation', 'book a table', 'restaurant reservation'],
    },
    {
        category: 'Restaurant',
        subcategory: 'Menu',
        department: 'Restaurant',
        priority: 'LOW',
        keywords: ['menu', 'restaurant menu', 'what food', 'cuisine', 'vegetarian', 'vegan', 'gluten free'],
    },

    // === LAUNDRY ===
    {
        category: 'Laundry',
        subcategory: 'Laundry Request',
        department: 'Laundry',
        priority: 'MEDIUM',
        keywords: ['laundry', 'clothes', 'dry cleaning', 'pressing', 'ironing', 'wash clothes', 'laundry service'],
    },

    // === TRANSPORTATION ===
    {
        category: 'Transportation',
        subcategory: 'Taxi/Cab',
        department: 'Transportation',
        priority: 'MEDIUM',
        keywords: ['taxi', 'cab', 'car', 'transfer', 'airport', 'pickup', 'drop', 'vehicle', 'transport', 'uber', 'ola', 'ride'],
    },

    // === CONCIERGE ===
    {
        category: 'Concierge',
        subcategory: 'Local Information',
        department: 'Concierge',
        priority: 'LOW',
        keywords: ['places to visit', 'tourist', 'sightseeing', 'nearby', 'recommendations', 'where to go', 'local'],
    },
    {
        category: 'Concierge',
        subcategory: 'Booking',
        department: 'Concierge',
        priority: 'LOW',
        keywords: ['ticket', 'booking', 'reservation for activity', 'tour', 'event'],
    },

    // === AMENITIES ===
    {
        category: 'Amenities',
        subcategory: 'Spa',
        department: 'Amenities',
        priority: 'LOW',
        keywords: ['spa', 'massage', 'facial', 'body treatment', 'wellness'],
    },
    {
        category: 'Amenities',
        subcategory: 'Gym/Pool',
        department: 'Amenities',
        priority: 'LOW',
        keywords: ['gym', 'fitness', 'swimming', 'pool', 'exercise'],
    },
    {
        category: 'Amenities',
        subcategory: 'Business Center',
        department: 'Amenities',
        priority: 'LOW',
        keywords: ['meeting room', 'conference', 'boardroom', 'projector', 'print', 'printer', 'photocopy'],
    },

    // === SAFETY / CRITICAL ===
    {
        category: 'Emergency',
        subcategory: 'Safety',
        department: 'Maintenance',
        priority: 'CRITICAL',
        keywords: ['fire', 'smoke', 'medical', 'emergency', 'accident', 'injury', 'help', 'hurt', 'ambulance', 'danger', 'security threat'],
    },
];

// === Main Classifier Function ===

export function classifyGuestRequest(requestText: string): ClassificationResult {
    const text = requestText.toLowerCase();
    const words = text.split(/\s+/);

    let bestMatch: CategoryRule | null = null;
    let bestScore = 0;
    let overridePriority: Priority | null = null;

    for (const rule of CLASSIFICATION_RULES) {
        let score = 0;

        // Primary keyword matching
        for (const keyword of rule.keywords) {
            if (text.includes(keyword)) {
                // Weight by keyword specificity (longer = more specific)
                score += keyword.split(' ').length * 10;
            }
        }

        if (score === 0) continue;

        // Context keyword bonus
        if (rule.contextKeywords) {
            for (const ctx of rule.contextKeywords) {
                if (text.includes(ctx)) score += 5;
            }
        }

        // Check priority overrides
        if (rule.priorityOverrideKeywords) {
            for (const override of rule.priorityOverrideKeywords) {
                for (const kw of override.keywords) {
                    if (text.includes(kw)) {
                        overridePriority = override.priority;
                        score += 20; // boost score for overrides
                    }
                }
            }
        }

        if (score > bestScore) {
            bestScore = score;
            bestMatch = rule;
        }
    }

    // Calculate confidence based on score
    const maxPossibleScore = 100;
    const rawConfidence = Math.min(bestScore / maxPossibleScore, 1);
    const confidence = Math.max(0.55, Math.min(0.98, rawConfidence + 0.55));

    if (!bestMatch) {
        // Fallback classification
        return {
            category: 'General',
            subcategory: 'Enquiry',
            priority: 'LOW',
            department: 'Concierge',
            reasoning: 'Unable to determine a specific category from the request. Routing to the Concierge team for further assistance.',
            confidence: 0.55,
        };
    }

    const finalPriority = overridePriority || bestMatch.priority;

    const reasoningMap: Record<string, string> = {
        'Air Conditioning': `AC failure directly affects guest comfort and requires prompt intervention by the Maintenance team.`,
        'Plumbing': `Water supply issue impacts basic guest amenities. Prioritized for Maintenance response.`,
        'Toilet': `Toilet malfunction is a critical bathroom amenity issue requiring immediate Maintenance attention.`,
        'Electrical': `Electrical issue requires urgent safety assessment by the Maintenance team.`,
        'Door & Lock': `Room access issue directly affects guest security and requires priority handling.`,
        'Room Cleaning': `Housekeeping requested to service the guest's room. Standard priority for Housekeeping team.`,
        'Towels': `Additional towel request routed to Housekeeping for fulfillment.`,
        'Food Order': `Room Service food order request. Routed to Room Service for prompt delivery.`,
        'Laundry Request': `Laundry service request routed to the Laundry team for pickup and processing.`,
        'Taxi/Cab': `Transportation request for pickup or transfer. Routed to Transportation team.`,
        'Safety': `EMERGENCY detected. Immediate escalation to Maintenance and Security. Guest safety is the top priority.`,
    };

    const reasoning = reasoningMap[bestMatch.subcategory] ||
        `${bestMatch.category} — ${bestMatch.subcategory} request identified. Routed to the ${bestMatch.department} department for handling.`;

    return {
        category: bestMatch.category,
        subcategory: bestMatch.subcategory,
        priority: finalPriority,
        department: bestMatch.department,
        reasoning,
        confidence: parseFloat(confidence.toFixed(2)),
    };
}
