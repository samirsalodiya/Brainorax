// ============================================================================
// APTORA AI — PSYCHOMETRIC OPTION SCORING MATRIX
// Track 1: Junior (Class 9-10): jq01 - jq100
// Track 2: Senior (Class 11-12): sq01 - sq100
// Total: 200 Questions x 4 Options (800 Option Scored Nodes)
// Dimensions:
//   realistic, investigative, artistic, social, enterprising, conventional
//   logical, numerical, linguistic, growth, grit, curiosity
// Scale: 1 to 4 points per dimension.
// ============================================================================

export type TraitKey =
  | "realistic"
  | "investigative"
  | "artistic"
  | "social"
  | "enterprising"
  | "conventional"
  | "logical"
  | "numerical"
  | "linguistic"
  | "growth"
  | "grit"
  | "curiosity";

export type OptionScores = Partial<Record<TraitKey, number>>;
export type QuestionScoreMap = Record<"a" | "b" | "c" | "d", OptionScores>;

export const SCORING_MATRIX: Record<string, QuestionScoreMap> = {
  "jq01": {
    "a": {
      "conventional": 4,
      "linguistic": 3,
      "realistic": 1,
      "social": 1,
      "artistic": 1
    },
    "b": {
      "realistic": 3,
      "conventional": 1,
      "social": 1,
      "artistic": 1
    },
    "c": {
      "social": 4,
      "enterprising": 3,
      "conventional": 1,
      "realistic": 1,
      "artistic": 1
    },
    "d": {
      "artistic": 4,
      "linguistic": 3,
      "conventional": 1,
      "realistic": 1,
      "social": 1
    }
  },
  "jq02": {
    "a": {
      "conventional": 4,
      "realistic": 3,
      "artistic": 1,
      "investigative": 1,
      "social": 1
    },
    "b": {
      "artistic": 4,
      "realistic": 3,
      "conventional": 1,
      "investigative": 1,
      "social": 1
    },
    "c": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "conventional": 1,
      "artistic": 1,
      "investigative": 1
    }
  },
  "jq03": {
    "a": {
      "logical": 4,
      "numerical": 3,
      "realistic": 1,
      "social": 1,
      "investigative": 1
    },
    "b": {
      "realistic": 4,
      "artistic": 3,
      "logical": 1,
      "social": 1,
      "investigative": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "realistic": 1,
      "investigative": 1
    },
    "d": {
      "investigative": 4,
      "realistic": 3,
      "logical": 1,
      "social": 1
    }
  },
  "jq04": {
    "a": {
      "linguistic": 4,
      "social": 3,
      "artistic": 1,
      "realistic": 1,
      "logical": 1
    },
    "b": {
      "artistic": 3,
      "linguistic": 1,
      "realistic": 1,
      "logical": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "linguistic": 1,
      "artistic": 1,
      "logical": 1
    },
    "d": {
      "logical": 4,
      "investigative": 3,
      "linguistic": 1,
      "artistic": 1,
      "realistic": 1
    }
  },
  "jq05": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1,
      "social": 1,
      "realistic": 1
    },
    "b": {
      "conventional": 4,
      "linguistic": 3,
      "investigative": 1,
      "social": 1,
      "realistic": 1
    },
    "c": {
      "social": 4,
      "enterprising": 3,
      "investigative": 1,
      "conventional": 1,
      "realistic": 1
    },
    "d": {
      "realistic": 4,
      "investigative": 3,
      "conventional": 1,
      "social": 1
    }
  },
  "jq06": {
    "a": {
      "artistic": 3,
      "conventional": 1,
      "investigative": 1,
      "realistic": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "artistic": 1,
      "investigative": 1,
      "realistic": 1
    },
    "c": {
      "investigative": 4,
      "logical": 3,
      "artistic": 1,
      "conventional": 1,
      "realistic": 1
    },
    "d": {
      "realistic": 4,
      "growth": 3,
      "artistic": 1,
      "conventional": 1,
      "investigative": 1
    }
  },
  "jq07": {
    "a": {
      "artistic": 4,
      "curiosity": 3,
      "conventional": 1,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "conventional": 4,
      "linguistic": 3,
      "artistic": 1,
      "realistic": 1,
      "social": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "artistic": 1,
      "conventional": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "artistic": 1,
      "conventional": 1,
      "realistic": 1
    }
  },
  "jq08": {
    "a": {
      "logical": 4,
      "conventional": 3,
      "artistic": 1,
      "social": 1
    },
    "b": {
      "artistic": 4,
      "conventional": 3,
      "logical": 1,
      "social": 1
    },
    "c": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "artistic": 1,
      "conventional": 1
    }
  },
  "jq09": {
    "a": {
      "artistic": 4,
      "investigative": 3,
      "social": 1
    },
    "b": {
      "investigative": 4,
      "logical": 3,
      "artistic": 1,
      "social": 1
    },
    "c": {
      "artistic": 4,
      "realistic": 3,
      "investigative": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "artistic": 1,
      "investigative": 1
    }
  },
  "jq10": {
    "a": {
      "numerical": 4,
      "logical": 3,
      "artistic": 1,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "artistic": 3,
      "numerical": 1,
      "realistic": 1,
      "social": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "numerical": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "numerical": 1,
      "artistic": 1,
      "realistic": 1
    }
  },
  "jq11": {
    "a": {
      "linguistic": 4,
      "social": 3,
      "conventional": 1,
      "artistic": 1
    },
    "b": {
      "conventional": 4,
      "logical": 3,
      "linguistic": 1,
      "artistic": 1,
      "social": 1
    },
    "c": {
      "artistic": 3,
      "linguistic": 1,
      "conventional": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "linguistic": 1,
      "conventional": 1,
      "artistic": 1
    }
  },
  "jq12": {
    "a": {
      "conventional": 4,
      "logical": 3,
      "realistic": 1,
      "investigative": 1
    },
    "b": {
      "realistic": 4,
      "curiosity": 3,
      "conventional": 1,
      "investigative": 1
    },
    "c": {
      "realistic": 4,
      "artistic": 3,
      "conventional": 1,
      "investigative": 1
    },
    "d": {
      "investigative": 4,
      "growth": 3,
      "conventional": 1,
      "realistic": 1
    }
  },
  "jq13": {
    "a": {
      "investigative": 4,
      "social": 3,
      "conventional": 1,
      "artistic": 1,
      "enterprising": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "investigative": 1,
      "artistic": 1,
      "enterprising": 1
    },
    "c": {
      "artistic": 4,
      "linguistic": 3,
      "investigative": 1,
      "conventional": 1,
      "enterprising": 1
    },
    "d": {
      "enterprising": 4,
      "social": 3,
      "investigative": 1,
      "conventional": 1,
      "artistic": 1
    }
  },
  "jq14": {
    "a": {
      "artistic": 4,
      "logical": 3,
      "numerical": 1,
      "realistic": 1,
      "linguistic": 1
    },
    "b": {
      "numerical": 4,
      "conventional": 3,
      "artistic": 1,
      "realistic": 1,
      "linguistic": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "artistic": 1,
      "numerical": 1,
      "linguistic": 1
    },
    "d": {
      "linguistic": 4,
      "investigative": 3,
      "artistic": 1,
      "numerical": 1,
      "realistic": 1
    }
  },
  "jq15": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "social": 1,
      "realistic": 1,
      "enterprising": 1
    },
    "b": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "realistic": 1,
      "enterprising": 1
    },
    "c": {
      "realistic": 4,
      "artistic": 3,
      "investigative": 1,
      "social": 1,
      "enterprising": 1
    },
    "d": {
      "enterprising": 4,
      "logical": 3,
      "investigative": 1,
      "social": 1,
      "realistic": 1
    }
  },
  "jq16": {
    "a": {
      "logical": 4,
      "enterprising": 3,
      "conventional": 1,
      "social": 1,
      "numerical": 1
    },
    "b": {
      "conventional": 4,
      "logical": 3,
      "social": 1,
      "numerical": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "conventional": 1,
      "numerical": 1
    },
    "d": {
      "numerical": 4,
      "grit": 3,
      "logical": 1,
      "conventional": 1,
      "social": 1
    }
  },
  "jq17": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "curiosity": 1,
      "social": 1
    },
    "b": {
      "curiosity": 4,
      "realistic": 3,
      "logical": 1,
      "investigative": 1,
      "social": 1
    },
    "c": {
      "investigative": 4,
      "growth": 3,
      "logical": 1,
      "curiosity": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "curiosity": 1,
      "investigative": 1
    }
  },
  "jq18": {
    "a": {
      "investigative": 4,
      "numerical": 3,
      "conventional": 1,
      "social": 1
    },
    "b": {
      "conventional": 4,
      "social": 3,
      "investigative": 1
    },
    "c": {
      "conventional": 4,
      "numerical": 3,
      "investigative": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "investigative": 1,
      "conventional": 1
    }
  },
  "jq19": {
    "a": {
      "logical": 4,
      "conventional": 3,
      "investigative": 1,
      "artistic": 1
    },
    "b": {
      "investigative": 4,
      "logical": 3,
      "artistic": 1,
      "conventional": 1
    },
    "c": {
      "artistic": 3,
      "logical": 1,
      "investigative": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "investigative": 1,
      "artistic": 1
    }
  },
  "jq20": {
    "a": {
      "logical": 4,
      "enterprising": 3,
      "conventional": 1,
      "growth": 1
    },
    "b": {
      "enterprising": 4,
      "social": 3,
      "logical": 1,
      "conventional": 1,
      "growth": 1
    },
    "c": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "enterprising": 1,
      "growth": 1
    },
    "d": {
      "growth": 4,
      "grit": 3,
      "logical": 1,
      "enterprising": 1,
      "conventional": 1
    }
  },
  "jq21": {
    "a": {
      "logical": 4,
      "conventional": 3,
      "enterprising": 1,
      "social": 1
    },
    "b": {
      "enterprising": 4,
      "social": 3,
      "logical": 1,
      "conventional": 1
    },
    "c": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "enterprising": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "enterprising": 1,
      "conventional": 1
    }
  },
  "jq22": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1,
      "social": 1,
      "realistic": 1
    },
    "b": {
      "conventional": 4,
      "realistic": 3,
      "investigative": 1,
      "social": 1
    },
    "c": {
      "social": 4,
      "conventional": 3,
      "investigative": 1,
      "realistic": 1
    },
    "d": {
      "realistic": 4,
      "enterprising": 3,
      "investigative": 1,
      "conventional": 1,
      "social": 1
    }
  },
  "jq23": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1,
      "social": 1
    },
    "b": {
      "investigative": 4,
      "realistic": 3,
      "conventional": 1,
      "social": 1
    },
    "c": {
      "conventional": 4,
      "numerical": 3,
      "investigative": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "conventional": 1
    }
  },
  "jq24": {
    "a": {
      "conventional": 4,
      "logical": 3,
      "enterprising": 1,
      "social": 1
    },
    "b": {
      "enterprising": 4,
      "social": 3,
      "conventional": 1
    },
    "c": {
      "conventional": 4,
      "numerical": 3,
      "enterprising": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "conventional": 1,
      "enterprising": 1
    }
  },
  "jq25": {
    "a": {
      "logical": 4,
      "growth": 3,
      "realistic": 1,
      "curiosity": 1
    },
    "b": {
      "realistic": 4,
      "conventional": 3,
      "logical": 1,
      "curiosity": 1
    },
    "c": {
      "curiosity": 4,
      "artistic": 3,
      "logical": 1,
      "realistic": 1
    },
    "d": {
      "realistic": 4,
      "grit": 3,
      "logical": 1,
      "curiosity": 1
    }
  },
  "jq26": {
    "a": {
      "numerical": 4,
      "logical": 3,
      "social": 1,
      "realistic": 1,
      "enterprising": 1
    },
    "b": {
      "social": 4,
      "conventional": 3,
      "numerical": 1,
      "realistic": 1,
      "enterprising": 1
    },
    "c": {
      "realistic": 4,
      "conventional": 3,
      "numerical": 1,
      "social": 1,
      "enterprising": 1
    },
    "d": {
      "enterprising": 4,
      "growth": 3,
      "numerical": 1,
      "social": 1,
      "realistic": 1
    }
  },
  "jq27": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "conventional": 1
    },
    "b": {
      "conventional": 4,
      "logical": 3,
      "investigative": 1
    },
    "c": {
      "investigative": 4,
      "linguistic": 3,
      "logical": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "investigative": 1
    }
  },
  "jq28": {
    "a": {
      "conventional": 4,
      "logical": 3,
      "realistic": 1,
      "growth": 1
    },
    "b": {
      "realistic": 4,
      "grit": 3,
      "conventional": 1,
      "growth": 1
    },
    "c": {
      "conventional": 4,
      "numerical": 3,
      "realistic": 1,
      "growth": 1
    },
    "d": {
      "growth": 4,
      "curiosity": 3,
      "conventional": 1,
      "realistic": 1
    }
  },
  "jq29": {
    "a": {
      "logical": 4,
      "numerical": 3,
      "investigative": 1,
      "social": 1
    },
    "b": {
      "investigative": 4,
      "logical": 3,
      "social": 1
    },
    "c": {
      "social": 4,
      "growth": 3,
      "logical": 1,
      "investigative": 1
    },
    "d": {
      "investigative": 4,
      "growth": 3,
      "logical": 1,
      "social": 1
    }
  },
  "jq30": {
    "a": {
      "conventional": 4,
      "numerical": 3,
      "enterprising": 1,
      "social": 1
    },
    "b": {
      "conventional": 4,
      "logical": 3,
      "enterprising": 1,
      "social": 1
    },
    "c": {
      "enterprising": 4,
      "growth": 3,
      "conventional": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "conventional": 1
    }
  },
  "jq31": {
    "a": {
      "logical": 4,
      "linguistic": 3,
      "artistic": 1,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "artistic": 3,
      "logical": 1,
      "realistic": 1,
      "social": 1
    },
    "c": {
      "realistic": 3,
      "logical": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "curiosity": 3,
      "logical": 1,
      "artistic": 1,
      "realistic": 1
    }
  },
  "jq32": {
    "a": {
      "conventional": 4,
      "linguistic": 3,
      "artistic": 1,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "artistic": 3,
      "conventional": 1,
      "realistic": 1,
      "social": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "conventional": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "conventional": 1,
      "artistic": 1,
      "realistic": 1
    }
  },
  "jq33": {
    "a": {
      "artistic": 4,
      "investigative": 3,
      "logical": 1,
      "social": 1
    },
    "b": {
      "investigative": 4,
      "linguistic": 3,
      "artistic": 1,
      "logical": 1,
      "social": 1
    },
    "c": {
      "logical": 4,
      "investigative": 3,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "conventional": 3,
      "artistic": 1,
      "investigative": 1,
      "logical": 1
    }
  },
  "jq34": {
    "a": {
      "conventional": 4,
      "grit": 3,
      "curiosity": 1,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "curiosity": 4,
      "investigative": 3,
      "conventional": 1,
      "realistic": 1,
      "social": 1
    },
    "c": {
      "realistic": 4,
      "curiosity": 3,
      "conventional": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "conventional": 1,
      "curiosity": 1,
      "realistic": 1
    }
  },
  "jq35": {
    "a": {
      "linguistic": 4,
      "conventional": 3,
      "artistic": 1,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "artistic": 3,
      "linguistic": 1,
      "realistic": 1,
      "social": 1
    },
    "c": {
      "realistic": 4,
      "numerical": 3,
      "linguistic": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "artistic": 1,
      "realistic": 1
    }
  },
  "jq36": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "realistic": 1,
      "curiosity": 1
    },
    "b": {
      "investigative": 4,
      "curiosity": 3,
      "realistic": 1
    },
    "c": {
      "realistic": 4,
      "enterprising": 3,
      "investigative": 1,
      "curiosity": 1
    },
    "d": {
      "curiosity": 4,
      "growth": 3,
      "investigative": 1,
      "realistic": 1
    }
  },
  "jq37": {
    "a": {
      "logical": 4,
      "linguistic": 3,
      "curiosity": 1,
      "realistic": 1,
      "artistic": 1
    },
    "b": {
      "curiosity": 4,
      "investigative": 3,
      "logical": 1,
      "realistic": 1,
      "artistic": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "logical": 1,
      "curiosity": 1,
      "artistic": 1
    },
    "d": {
      "artistic": 4,
      "growth": 3,
      "logical": 1,
      "curiosity": 1,
      "realistic": 1
    }
  },
  "jq38": {
    "a": {
      "logical": 4,
      "conventional": 3,
      "investigative": 1,
      "artistic": 1,
      "social": 1
    },
    "b": {
      "investigative": 4,
      "logical": 3,
      "artistic": 1,
      "social": 1
    },
    "c": {
      "artistic": 4,
      "growth": 3,
      "logical": 1,
      "investigative": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "investigative": 1,
      "artistic": 1
    }
  },
  "jq39": {
    "a": {
      "curiosity": 4,
      "investigative": 3,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "realistic": 4,
      "social": 3,
      "curiosity": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "curiosity": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "curiosity": 1,
      "realistic": 1
    }
  },
  "jq40": {
    "a": {
      "numerical": 4,
      "logical": 3,
      "realistic": 1,
      "curiosity": 1,
      "social": 1
    },
    "b": {
      "realistic": 3,
      "numerical": 1,
      "curiosity": 1,
      "social": 1
    },
    "c": {
      "curiosity": 4,
      "investigative": 3,
      "numerical": 1,
      "realistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "numerical": 1,
      "realistic": 1,
      "curiosity": 1
    }
  },
  "jq41": {
    "a": {
      "logical": 4,
      "enterprising": 3,
      "social": 1,
      "realistic": 1
    },
    "b": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "realistic": 1
    },
    "c": {
      "social": 4,
      "enterprising": 3,
      "logical": 1,
      "realistic": 1
    },
    "d": {
      "realistic": 4,
      "grit": 3,
      "logical": 1,
      "social": 1
    }
  },
  "jq42": {
    "a": {
      "logical": 4,
      "grit": 3,
      "conventional": 1,
      "growth": 1,
      "social": 1
    },
    "b": {
      "conventional": 4,
      "linguistic": 3,
      "logical": 1,
      "growth": 1,
      "social": 1
    },
    "c": {
      "growth": 4,
      "curiosity": 3,
      "logical": 1,
      "conventional": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "conventional": 1,
      "growth": 1
    }
  },
  "jq43": {
    "a": {
      "growth": 4,
      "enterprising": 3,
      "investigative": 1,
      "social": 1,
      "grit": 1
    },
    "b": {
      "investigative": 4,
      "logical": 3,
      "growth": 1,
      "social": 1,
      "grit": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "growth": 1,
      "investigative": 1,
      "grit": 1
    },
    "d": {
      "grit": 4,
      "realistic": 3,
      "growth": 1,
      "investigative": 1,
      "social": 1
    }
  },
  "jq44": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "artistic": 1,
      "conventional": 1,
      "social": 1
    },
    "b": {
      "artistic": 4,
      "enterprising": 3,
      "logical": 1,
      "conventional": 1,
      "social": 1
    },
    "c": {
      "conventional": 4,
      "enterprising": 3,
      "logical": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "artistic": 1,
      "conventional": 1
    }
  },
  "jq45": {
    "a": {
      "investigative": 4,
      "growth": 3,
      "social": 1,
      "conventional": 1
    },
    "b": {
      "growth": 4,
      "logical": 3,
      "investigative": 1,
      "social": 1,
      "conventional": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "growth": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "grit": 3,
      "investigative": 1,
      "growth": 1,
      "social": 1
    }
  },
  "jq46": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "growth": 1,
      "social": 1
    },
    "b": {
      "growth": 4,
      "curiosity": 3,
      "logical": 1,
      "social": 1
    },
    "c": {
      "social": 4,
      "growth": 3,
      "logical": 1
    },
    "d": {
      "logical": 4,
      "grit": 3,
      "growth": 1,
      "social": 1
    }
  },
  "jq47": {
    "a": {
      "logical": 4,
      "enterprising": 3,
      "conventional": 1,
      "growth": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "growth": 1
    },
    "c": {
      "conventional": 4,
      "grit": 3,
      "logical": 1,
      "growth": 1
    },
    "d": {
      "growth": 4,
      "grit": 3,
      "logical": 1,
      "conventional": 1
    }
  },
  "jq48": {
    "a": {
      "investigative": 4,
      "linguistic": 3,
      "realistic": 1,
      "social": 1,
      "logical": 1
    },
    "b": {
      "realistic": 4,
      "curiosity": 3,
      "investigative": 1,
      "social": 1,
      "logical": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "realistic": 1,
      "logical": 1
    },
    "d": {
      "logical": 4,
      "growth": 3,
      "investigative": 1,
      "realistic": 1,
      "social": 1
    }
  },
  "jq49": {
    "a": {
      "logical": 4,
      "growth": 3,
      "investigative": 1,
      "social": 1
    },
    "b": {
      "investigative": 4,
      "conventional": 3,
      "logical": 1,
      "social": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "investigative": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "logical": 1,
      "investigative": 1
    }
  },
  "jq50": {
    "a": {
      "growth": 4,
      "logical": 3,
      "enterprising": 1,
      "curiosity": 1,
      "realistic": 1
    },
    "b": {
      "enterprising": 4,
      "conventional": 3,
      "growth": 1,
      "curiosity": 1,
      "realistic": 1
    },
    "c": {
      "curiosity": 4,
      "growth": 3,
      "enterprising": 1,
      "realistic": 1
    },
    "d": {
      "realistic": 4,
      "conventional": 3,
      "growth": 1,
      "enterprising": 1,
      "curiosity": 1
    }
  },
  "jq51": {
    "a": {
      "social": 4,
      "linguistic": 3,
      "enterprising": 1,
      "conventional": 1
    },
    "b": {
      "enterprising": 4,
      "social": 3,
      "conventional": 1
    },
    "c": {
      "social": 4,
      "growth": 3,
      "enterprising": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "enterprising": 3,
      "social": 1
    }
  },
  "jq52": {
    "a": {
      "social": 4,
      "linguistic": 3,
      "conventional": 1
    },
    "b": {
      "linguistic": 4,
      "social": 3,
      "conventional": 1
    },
    "c": {
      "conventional": 4,
      "growth": 3,
      "social": 1,
      "linguistic": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "linguistic": 1,
      "conventional": 1
    }
  },
  "jq53": {
    "a": {
      "enterprising": 4,
      "social": 3,
      "conventional": 1
    },
    "b": {
      "social": 4,
      "linguistic": 3,
      "enterprising": 1,
      "conventional": 1
    },
    "c": {
      "conventional": 4,
      "enterprising": 3,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "conventional": 1
    }
  },
  "jq54": {
    "a": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "enterprising": 1
    },
    "b": {
      "logical": 4,
      "conventional": 3,
      "social": 1,
      "enterprising": 1
    },
    "c": {
      "enterprising": 4,
      "social": 3,
      "logical": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "logical": 1,
      "enterprising": 1
    }
  },
  "jq55": {
    "a": {
      "social": 4,
      "growth": 3,
      "linguistic": 1,
      "conventional": 1
    },
    "b": {
      "linguistic": 4,
      "social": 3,
      "conventional": 1
    },
    "c": {
      "conventional": 4,
      "social": 3,
      "linguistic": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "linguistic": 1,
      "conventional": 1
    }
  },
  "jq56": {
    "a": {
      "enterprising": 4,
      "social": 3,
      "conventional": 1,
      "logical": 1
    },
    "b": {
      "conventional": 4,
      "grit": 3,
      "enterprising": 1,
      "social": 1,
      "logical": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "enterprising": 1,
      "conventional": 1,
      "logical": 1
    },
    "d": {
      "logical": 4,
      "enterprising": 3,
      "conventional": 1,
      "social": 1
    }
  },
  "jq57": {
    "a": {
      "social": 4,
      "linguistic": 3,
      "enterprising": 1
    },
    "b": {
      "enterprising": 4,
      "social": 3
    },
    "c": {
      "social": 4,
      "growth": 3,
      "enterprising": 1
    },
    "d": {
      "enterprising": 4,
      "growth": 3,
      "social": 1
    }
  },
  "jq58": {
    "a": {
      "social": 4,
      "growth": 3,
      "conventional": 1
    },
    "b": {
      "social": 4,
      "linguistic": 3,
      "conventional": 1,
      "growth": 1
    },
    "c": {
      "conventional": 4,
      "grit": 3,
      "social": 1,
      "growth": 1
    },
    "d": {
      "growth": 4,
      "social": 3,
      "conventional": 1
    }
  },
  "jq59": {
    "a": {
      "enterprising": 4,
      "social": 3,
      "conventional": 1,
      "realistic": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "enterprising": 1,
      "social": 1,
      "realistic": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "enterprising": 1,
      "conventional": 1,
      "realistic": 1
    },
    "d": {
      "realistic": 4,
      "grit": 3,
      "enterprising": 1,
      "conventional": 1,
      "social": 1
    }
  },
  "jq60": {
    "a": {
      "social": 4,
      "linguistic": 3,
      "growth": 1,
      "logical": 1
    },
    "b": {
      "growth": 4,
      "social": 3,
      "logical": 1
    },
    "c": {
      "logical": 4,
      "linguistic": 3,
      "social": 1,
      "growth": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "growth": 1,
      "logical": 1
    }
  },
  "jq61": {
    "a": {
      "grit": 4,
      "growth": 4
    },
    "b": {
      "grit": 3,
      "growth": 3
    },
    "c": {
      "grit": 2,
      "growth": 2
    },
    "d": {
      "grit": 1,
      "growth": 1
    }
  },
  "jq62": {
    "a": {
      "growth": 4,
      "logical": 4
    },
    "b": {
      "growth": 3,
      "logical": 3
    },
    "c": {
      "growth": 2,
      "logical": 2
    },
    "d": {
      "growth": 1,
      "logical": 1
    }
  },
  "jq63": {
    "a": {
      "grit": 4,
      "conventional": 4
    },
    "b": {
      "grit": 3,
      "conventional": 3
    },
    "c": {
      "grit": 2,
      "conventional": 2
    },
    "d": {
      "grit": 1,
      "conventional": 1
    }
  },
  "jq64": {
    "a": {
      "growth": 4,
      "curiosity": 4
    },
    "b": {
      "growth": 3,
      "curiosity": 3
    },
    "c": {
      "growth": 2,
      "curiosity": 2
    },
    "d": {
      "growth": 1,
      "curiosity": 1
    }
  },
  "jq65": {
    "a": {
      "grit": 4,
      "growth": 4
    },
    "b": {
      "grit": 3,
      "growth": 3
    },
    "c": {
      "grit": 2,
      "growth": 2
    },
    "d": {
      "grit": 1,
      "growth": 1
    }
  },
  "jq66": {
    "a": {
      "growth": 4,
      "conventional": 4
    },
    "b": {
      "growth": 3,
      "conventional": 3
    },
    "c": {
      "growth": 2,
      "conventional": 2
    },
    "d": {
      "growth": 1,
      "conventional": 1
    }
  },
  "jq67": {
    "a": {
      "grit": 4,
      "growth": 4
    },
    "b": {
      "grit": 3,
      "growth": 3
    },
    "c": {
      "grit": 2,
      "growth": 2
    },
    "d": {
      "grit": 1,
      "growth": 1
    }
  },
  "jq68": {
    "a": {
      "growth": 4,
      "social": 4
    },
    "b": {
      "growth": 3,
      "social": 3
    },
    "c": {
      "growth": 2,
      "social": 2
    },
    "d": {
      "growth": 1,
      "social": 1
    }
  },
  "jq69": {
    "a": {
      "grit": 4,
      "conventional": 4
    },
    "b": {
      "grit": 3,
      "conventional": 3
    },
    "c": {
      "grit": 2,
      "conventional": 2
    },
    "d": {
      "grit": 1,
      "conventional": 1
    }
  },
  "jq70": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "jq71": {
    "a": {
      "investigative": 4,
      "curiosity": 3,
      "realistic": 1,
      "artistic": 1
    },
    "b": {
      "investigative": 4,
      "logical": 3,
      "realistic": 1,
      "artistic": 1
    },
    "c": {
      "realistic": 3,
      "investigative": 1,
      "artistic": 1
    },
    "d": {
      "artistic": 4,
      "linguistic": 3,
      "investigative": 1,
      "realistic": 1
    }
  },
  "jq72": {
    "a": {
      "numerical": 4,
      "logical": 3,
      "artistic": 1,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "artistic": 4,
      "linguistic": 3,
      "numerical": 1,
      "realistic": 1,
      "social": 1
    },
    "c": {
      "realistic": 4,
      "investigative": 3,
      "numerical": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "numerical": 1,
      "artistic": 1,
      "realistic": 1
    }
  },
  "jq73": {
    "a": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "realistic": 1
    },
    "b": {
      "investigative": 4,
      "numerical": 3,
      "social": 1,
      "realistic": 1,
      "linguistic": 1
    },
    "c": {
      "realistic": 4,
      "artistic": 3,
      "social": 1,
      "investigative": 1,
      "linguistic": 1
    },
    "d": {
      "linguistic": 4,
      "conventional": 3,
      "social": 1,
      "investigative": 1,
      "realistic": 1
    }
  },
  "jq74": {
    "a": {
      "conventional": 4,
      "numerical": 3,
      "artistic": 1,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "artistic": 3,
      "conventional": 1,
      "realistic": 1,
      "social": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "conventional": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "conventional": 1,
      "artistic": 1,
      "realistic": 1
    }
  },
  "jq75": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "realistic": 1,
      "social": 1,
      "artistic": 1
    },
    "b": {
      "realistic": 4,
      "investigative": 3,
      "logical": 1,
      "social": 1,
      "artistic": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "realistic": 1,
      "artistic": 1
    },
    "d": {
      "artistic": 4,
      "conventional": 3,
      "logical": 1,
      "realistic": 1,
      "social": 1
    }
  },
  "jq76": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "artistic": 1,
      "numerical": 1,
      "social": 1
    },
    "b": {
      "artistic": 4,
      "curiosity": 3,
      "investigative": 1,
      "numerical": 1,
      "social": 1
    },
    "c": {
      "numerical": 4,
      "conventional": 3,
      "investigative": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "artistic": 1,
      "numerical": 1
    }
  },
  "jq77": {
    "a": {
      "investigative": 4,
      "curiosity": 3,
      "realistic": 1,
      "enterprising": 1,
      "social": 1
    },
    "b": {
      "realistic": 4,
      "conventional": 3,
      "investigative": 1,
      "enterprising": 1,
      "social": 1
    },
    "c": {
      "enterprising": 4,
      "numerical": 3,
      "investigative": 1,
      "realistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "investigative": 1,
      "realistic": 1,
      "enterprising": 1
    }
  },
  "jq78": {
    "a": {
      "investigative": 4,
      "curiosity": 3,
      "conventional": 1,
      "artistic": 1,
      "linguistic": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "investigative": 1,
      "artistic": 1,
      "linguistic": 1
    },
    "c": {
      "artistic": 3,
      "investigative": 1,
      "conventional": 1,
      "linguistic": 1
    },
    "d": {
      "linguistic": 4,
      "social": 3,
      "investigative": 1,
      "conventional": 1,
      "artistic": 1
    }
  },
  "jq79": {
    "a": {
      "realistic": 4,
      "investigative": 3,
      "artistic": 1,
      "conventional": 1,
      "social": 1
    },
    "b": {
      "artistic": 4,
      "realistic": 3,
      "conventional": 1,
      "social": 1
    },
    "c": {
      "conventional": 4,
      "numerical": 3,
      "realistic": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "realistic": 1,
      "artistic": 1,
      "conventional": 1
    }
  },
  "jq80": {
    "a": {
      "logical": 4,
      "numerical": 3,
      "artistic": 1,
      "realistic": 1,
      "enterprising": 1
    },
    "b": {
      "artistic": 4,
      "linguistic": 3,
      "logical": 1,
      "realistic": 1,
      "enterprising": 1
    },
    "c": {
      "realistic": 4,
      "investigative": 3,
      "logical": 1,
      "artistic": 1,
      "enterprising": 1
    },
    "d": {
      "enterprising": 4,
      "social": 3,
      "logical": 1,
      "artistic": 1,
      "realistic": 1
    }
  },
  "jq81": {
    "a": {
      "growth": 4,
      "grit": 3,
      "social": 1,
      "enterprising": 1,
      "investigative": 1
    },
    "b": {
      "social": 4,
      "linguistic": 3,
      "growth": 1,
      "enterprising": 1,
      "investigative": 1
    },
    "c": {
      "enterprising": 4,
      "numerical": 3,
      "growth": 1,
      "social": 1,
      "investigative": 1
    },
    "d": {
      "investigative": 4,
      "curiosity": 3,
      "growth": 1,
      "social": 1,
      "enterprising": 1
    }
  },
  "jq82": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "jq83": {
    "a": {
      "grit": 4,
      "growth": 4
    },
    "b": {
      "grit": 3,
      "growth": 3
    },
    "c": {
      "grit": 2,
      "growth": 2
    },
    "d": {
      "grit": 1,
      "growth": 1
    }
  },
  "jq84": {
    "a": {
      "social": 4,
      "linguistic": 3,
      "enterprising": 1,
      "conventional": 1
    },
    "b": {
      "enterprising": 4,
      "social": 3,
      "conventional": 1
    },
    "c": {
      "social": 4,
      "growth": 3,
      "enterprising": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "enterprising": 3,
      "social": 1
    }
  },
  "jq85": {
    "a": {
      "conventional": 4,
      "grit": 4
    },
    "b": {
      "conventional": 3,
      "grit": 3
    },
    "c": {
      "conventional": 2,
      "grit": 2
    },
    "d": {
      "conventional": 1,
      "grit": 1
    }
  },
  "jq86": {
    "a": {
      "realistic": 4,
      "curiosity": 3,
      "investigative": 1,
      "social": 1,
      "logical": 1
    },
    "b": {
      "investigative": 4,
      "conventional": 3,
      "realistic": 1,
      "social": 1,
      "logical": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "realistic": 1,
      "investigative": 1,
      "logical": 1
    },
    "d": {
      "logical": 4,
      "growth": 3,
      "realistic": 1,
      "investigative": 1,
      "social": 1
    }
  },
  "jq87": {
    "a": {
      "logical": 4,
      "enterprising": 3,
      "conventional": 1,
      "social": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "social": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "conventional": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "logical": 1,
      "conventional": 1
    }
  },
  "jq88": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "jq89": {
    "a": {
      "grit": 4,
      "conventional": 3,
      "growth": 1,
      "social": 1
    },
    "b": {
      "growth": 4,
      "curiosity": 3,
      "grit": 1,
      "social": 1
    },
    "c": {
      "social": 4,
      "enterprising": 3,
      "grit": 1,
      "growth": 1
    },
    "d": {
      "growth": 4,
      "grit": 3,
      "social": 1
    }
  },
  "jq90": {
    "a": {
      "growth": 4,
      "grit": 3,
      "curiosity": 1,
      "social": 1,
      "conventional": 1
    },
    "b": {
      "curiosity": 4,
      "investigative": 3,
      "growth": 1,
      "social": 1,
      "conventional": 1
    },
    "c": {
      "social": 4,
      "enterprising": 3,
      "growth": 1,
      "curiosity": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "logical": 3,
      "growth": 1,
      "curiosity": 1,
      "social": 1
    }
  },
  "jq91": {
    "a": {
      "growth": 4,
      "curiosity": 3,
      "social": 1,
      "logical": 1
    },
    "b": {
      "social": 4,
      "growth": 3,
      "logical": 1
    },
    "c": {
      "logical": 4,
      "investigative": 3,
      "growth": 1,
      "social": 1
    },
    "d": {
      "growth": 4,
      "grit": 3,
      "social": 1,
      "logical": 1
    }
  },
  "jq92": {
    "a": {
      "curiosity": 4,
      "investigative": 3,
      "logical": 1,
      "enterprising": 1,
      "social": 1
    },
    "b": {
      "logical": 4,
      "realistic": 3,
      "curiosity": 1,
      "enterprising": 1,
      "social": 1
    },
    "c": {
      "enterprising": 4,
      "conventional": 3,
      "curiosity": 1,
      "logical": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "curiosity": 1,
      "logical": 1,
      "enterprising": 1
    }
  },
  "jq93": {
    "a": {
      "conventional": 4,
      "linguistic": 3,
      "social": 1,
      "artistic": 1,
      "investigative": 1
    },
    "b": {
      "social": 4,
      "grit": 3,
      "conventional": 1,
      "artistic": 1,
      "investigative": 1
    },
    "c": {
      "artistic": 4,
      "linguistic": 3,
      "conventional": 1,
      "social": 1,
      "investigative": 1
    },
    "d": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1,
      "social": 1,
      "artistic": 1
    }
  },
  "jq94": {
    "a": {
      "linguistic": 4,
      "social": 3,
      "enterprising": 1,
      "artistic": 1
    },
    "b": {
      "enterprising": 4,
      "conventional": 3,
      "linguistic": 1,
      "artistic": 1,
      "social": 1
    },
    "c": {
      "artistic": 4,
      "realistic": 3,
      "linguistic": 1,
      "enterprising": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "linguistic": 1,
      "enterprising": 1,
      "artistic": 1
    }
  },
  "jq95": {
    "a": {
      "investigative": 4,
      "realistic": 3,
      "conventional": 1,
      "social": 1,
      "curiosity": 1
    },
    "b": {
      "conventional": 4,
      "logical": 3,
      "investigative": 1,
      "social": 1,
      "curiosity": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "conventional": 1,
      "curiosity": 1
    },
    "d": {
      "curiosity": 4,
      "growth": 3,
      "investigative": 1,
      "conventional": 1,
      "social": 1
    }
  },
  "jq96": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "jq97": {
    "a": {
      "logical": 4,
      "enterprising": 3,
      "investigative": 1,
      "social": 1
    },
    "b": {
      "investigative": 4,
      "logical": 3,
      "social": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "investigative": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "logical": 1,
      "investigative": 1
    }
  },
  "jq98": {
    "a": {
      "investigative": 4,
      "curiosity": 3,
      "artistic": 1,
      "numerical": 1,
      "social": 1
    },
    "b": {
      "artistic": 4,
      "realistic": 3,
      "investigative": 1,
      "numerical": 1,
      "social": 1
    },
    "c": {
      "numerical": 4,
      "logical": 3,
      "investigative": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "investigative": 1,
      "artistic": 1,
      "numerical": 1
    }
  },
  "jq99": {
    "a": {
      "growth": 4,
      "curiosity": 4
    },
    "b": {
      "growth": 3,
      "curiosity": 3
    },
    "c": {
      "growth": 2,
      "curiosity": 2
    },
    "d": {
      "growth": 1,
      "curiosity": 1
    }
  },
  "jq100": {
    "a": {
      "investigative": 4,
      "growth": 3,
      "enterprising": 1,
      "logical": 1
    },
    "b": {
      "growth": 4,
      "grit": 3,
      "investigative": 1,
      "enterprising": 1,
      "logical": 1
    },
    "c": {
      "enterprising": 4,
      "conventional": 3,
      "investigative": 1,
      "growth": 1,
      "logical": 1
    },
    "d": {
      "logical": 4,
      "growth": 3,
      "investigative": 1,
      "enterprising": 1
    }
  },
  "sq01": {
    "a": {
      "logical": 4,
      "growth": 3,
      "realistic": 1,
      "social": 1,
      "investigative": 1
    },
    "b": {
      "realistic": 4,
      "investigative": 3,
      "logical": 1,
      "social": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "realistic": 1,
      "investigative": 1
    },
    "d": {
      "investigative": 4,
      "curiosity": 3,
      "logical": 1,
      "realistic": 1,
      "social": 1
    }
  },
  "sq02": {
    "a": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "social": 1,
      "growth": 1
    },
    "b": {
      "logical": 4,
      "investigative": 3,
      "conventional": 1,
      "social": 1,
      "growth": 1
    },
    "c": {
      "social": 4,
      "growth": 3,
      "conventional": 1,
      "logical": 1
    },
    "d": {
      "growth": 4,
      "curiosity": 3,
      "conventional": 1,
      "logical": 1,
      "social": 1
    }
  },
  "sq03": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "conventional": 1,
      "social": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "investigative": 1,
      "social": 1
    },
    "c": {
      "investigative": 4,
      "realistic": 3,
      "logical": 1,
      "conventional": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "conventional": 1,
      "investigative": 1
    }
  },
  "sq04": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1,
      "social": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "investigative": 1,
      "social": 1,
      "logical": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "conventional": 1,
      "logical": 1
    },
    "d": {
      "logical": 4,
      "growth": 3,
      "investigative": 1,
      "conventional": 1,
      "social": 1
    }
  },
  "sq05": {
    "a": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "enterprising": 1
    },
    "b": {
      "logical": 4,
      "conventional": 3,
      "numerical": 1,
      "enterprising": 1
    },
    "c": {
      "numerical": 4,
      "investigative": 3,
      "conventional": 1,
      "logical": 1,
      "enterprising": 1
    },
    "d": {
      "enterprising": 4,
      "grit": 3,
      "conventional": 1,
      "logical": 1,
      "numerical": 1
    }
  },
  "sq06": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "growth": 1,
      "social": 1
    },
    "b": {
      "growth": 4,
      "grit": 3,
      "logical": 1,
      "social": 1,
      "investigative": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "growth": 1,
      "investigative": 1
    },
    "d": {
      "investigative": 4,
      "curiosity": 3,
      "logical": 1,
      "growth": 1,
      "social": 1
    }
  },
  "sq07": {
    "a": {
      "logical": 4,
      "conventional": 3,
      "numerical": 1,
      "enterprising": 1,
      "social": 1
    },
    "b": {
      "numerical": 4,
      "conventional": 3,
      "logical": 1,
      "enterprising": 1,
      "social": 1
    },
    "c": {
      "enterprising": 4,
      "grit": 3,
      "logical": 1,
      "numerical": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "numerical": 1,
      "enterprising": 1
    }
  },
  "sq08": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1,
      "linguistic": 1,
      "social": 1
    },
    "b": {
      "conventional": 4,
      "logical": 3,
      "investigative": 1,
      "linguistic": 1,
      "social": 1
    },
    "c": {
      "linguistic": 4,
      "investigative": 3,
      "conventional": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "conventional": 1
    }
  },
  "sq09": {
    "a": {
      "numerical": 4,
      "logical": 3,
      "enterprising": 1,
      "social": 1
    },
    "b": {
      "logical": 4,
      "conventional": 3,
      "numerical": 1,
      "enterprising": 1,
      "social": 1
    },
    "c": {
      "enterprising": 4,
      "growth": 3,
      "numerical": 1,
      "logical": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "numerical": 1,
      "logical": 1,
      "enterprising": 1
    }
  },
  "sq10": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "conventional": 1,
      "growth": 1,
      "social": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "growth": 1,
      "social": 1
    },
    "c": {
      "growth": 4,
      "grit": 3,
      "logical": 1,
      "conventional": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "conventional": 1,
      "growth": 1
    }
  },
  "sq11": {
    "a": {
      "logical": 4,
      "linguistic": 3,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "realistic": 3,
      "logical": 1,
      "social": 1
    },
    "c": {
      "realistic": 4,
      "investigative": 3,
      "logical": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "realistic": 1
    }
  },
  "sq12": {
    "a": {
      "curiosity": 4,
      "investigative": 3,
      "realistic": 1,
      "linguistic": 1,
      "social": 1
    },
    "b": {
      "realistic": 4,
      "grit": 3,
      "curiosity": 1,
      "linguistic": 1,
      "social": 1
    },
    "c": {
      "linguistic": 4,
      "conventional": 3,
      "curiosity": 1,
      "realistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "curiosity": 1,
      "realistic": 1
    }
  },
  "sq13": {
    "a": {
      "conventional": 4,
      "grit": 3,
      "numerical": 1,
      "linguistic": 1,
      "artistic": 1
    },
    "b": {
      "numerical": 4,
      "logical": 3,
      "conventional": 1,
      "linguistic": 1,
      "artistic": 1
    },
    "c": {
      "linguistic": 4,
      "social": 3,
      "conventional": 1,
      "numerical": 1,
      "artistic": 1
    },
    "d": {
      "artistic": 4,
      "conventional": 3,
      "numerical": 1,
      "linguistic": 1
    }
  },
  "sq14": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "realistic": 1,
      "curiosity": 1,
      "social": 1
    },
    "b": {
      "realistic": 4,
      "enterprising": 3,
      "investigative": 1,
      "curiosity": 1,
      "social": 1
    },
    "c": {
      "curiosity": 4,
      "growth": 3,
      "investigative": 1,
      "realistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "realistic": 1,
      "curiosity": 1
    }
  },
  "sq15": {
    "a": {
      "conventional": 4,
      "grit": 3,
      "artistic": 1,
      "investigative": 1,
      "social": 1
    },
    "b": {
      "artistic": 4,
      "realistic": 3,
      "conventional": 1,
      "investigative": 1,
      "social": 1
    },
    "c": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1,
      "artistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "growth": 3,
      "conventional": 1,
      "artistic": 1,
      "investigative": 1
    }
  },
  "sq16": {
    "a": {
      "curiosity": 4,
      "investigative": 4
    },
    "b": {
      "curiosity": 3,
      "investigative": 3
    },
    "c": {
      "curiosity": 2,
      "investigative": 2
    },
    "d": {
      "curiosity": 1,
      "investigative": 1
    }
  },
  "sq17": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "artistic": 1,
      "realistic": 1,
      "linguistic": 1
    },
    "b": {
      "artistic": 3,
      "logical": 1,
      "realistic": 1,
      "linguistic": 1
    },
    "c": {
      "realistic": 3,
      "logical": 1,
      "artistic": 1,
      "linguistic": 1
    },
    "d": {
      "linguistic": 4,
      "social": 3,
      "logical": 1,
      "artistic": 1,
      "realistic": 1
    }
  },
  "sq18": {
    "a": {
      "growth": 4,
      "curiosity": 4
    },
    "b": {
      "growth": 3,
      "curiosity": 3
    },
    "c": {
      "growth": 2,
      "curiosity": 2
    },
    "d": {
      "growth": 1,
      "curiosity": 1
    }
  },
  "sq19": {
    "a": {
      "curiosity": 4,
      "investigative": 3,
      "conventional": 1,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "curiosity": 1,
      "realistic": 1,
      "social": 1
    },
    "c": {
      "realistic": 4,
      "enterprising": 3,
      "curiosity": 1,
      "conventional": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "curiosity": 1,
      "conventional": 1,
      "realistic": 1
    }
  },
  "sq20": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "sq21": {
    "a": {
      "conventional": 4,
      "logical": 3,
      "social": 1,
      "enterprising": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "social": 1,
      "enterprising": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "conventional": 1,
      "enterprising": 1
    },
    "d": {
      "enterprising": 4,
      "growth": 3,
      "conventional": 1,
      "social": 1
    }
  },
  "sq22": {
    "a": {
      "conventional": 4,
      "grit": 4
    },
    "b": {
      "conventional": 3,
      "grit": 3
    },
    "c": {
      "conventional": 2,
      "grit": 2
    },
    "d": {
      "conventional": 1,
      "grit": 1
    }
  },
  "sq23": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "enterprising": 1,
      "social": 1,
      "grit": 1
    },
    "b": {
      "enterprising": 4,
      "growth": 3,
      "logical": 1,
      "social": 1,
      "grit": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "enterprising": 1,
      "grit": 1
    },
    "d": {
      "grit": 4,
      "conventional": 3,
      "logical": 1,
      "enterprising": 1,
      "social": 1
    }
  },
  "sq24": {
    "a": {
      "growth": 4,
      "social": 4
    },
    "b": {
      "growth": 3,
      "social": 3
    },
    "c": {
      "growth": 2,
      "social": 2
    },
    "d": {
      "growth": 1,
      "social": 1
    }
  },
  "sq25": {
    "a": {
      "conventional": 4,
      "grit": 4
    },
    "b": {
      "conventional": 3,
      "grit": 3
    },
    "c": {
      "conventional": 2,
      "grit": 2
    },
    "d": {
      "conventional": 1,
      "grit": 1
    }
  },
  "sq26": {
    "a": {
      "enterprising": 4,
      "logical": 3,
      "conventional": 1,
      "social": 1,
      "growth": 1
    },
    "b": {
      "conventional": 4,
      "grit": 3,
      "enterprising": 1,
      "social": 1,
      "growth": 1
    },
    "c": {
      "social": 4,
      "growth": 3,
      "enterprising": 1,
      "conventional": 1
    },
    "d": {
      "growth": 4,
      "curiosity": 3,
      "enterprising": 1,
      "conventional": 1,
      "social": 1
    }
  },
  "sq27": {
    "a": {
      "grit": 4,
      "growth": 4
    },
    "b": {
      "grit": 3,
      "growth": 3
    },
    "c": {
      "grit": 2,
      "growth": 2
    },
    "d": {
      "grit": 1,
      "growth": 1
    }
  },
  "sq28": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "enterprising": 1,
      "social": 1,
      "growth": 1
    },
    "b": {
      "enterprising": 4,
      "grit": 3,
      "investigative": 1,
      "social": 1,
      "growth": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "enterprising": 1,
      "growth": 1
    },
    "d": {
      "growth": 4,
      "enterprising": 3,
      "investigative": 1,
      "social": 1
    }
  },
  "sq29": {
    "a": {
      "conventional": 4,
      "enterprising": 4
    },
    "b": {
      "conventional": 3,
      "enterprising": 3
    },
    "c": {
      "conventional": 2,
      "enterprising": 2
    },
    "d": {
      "conventional": 1,
      "enterprising": 1
    }
  },
  "sq30": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "sq31": {
    "a": {
      "linguistic": 4,
      "social": 3,
      "conventional": 1,
      "investigative": 1
    },
    "b": {
      "social": 4,
      "enterprising": 3,
      "linguistic": 1,
      "conventional": 1,
      "investigative": 1
    },
    "c": {
      "conventional": 4,
      "social": 3,
      "linguistic": 1,
      "investigative": 1
    },
    "d": {
      "investigative": 4,
      "linguistic": 3,
      "social": 1,
      "conventional": 1
    }
  },
  "sq32": {
    "a": {
      "linguistic": 4,
      "social": 3,
      "artistic": 1,
      "logical": 1
    },
    "b": {
      "artistic": 4,
      "linguistic": 3,
      "social": 1,
      "logical": 1
    },
    "c": {
      "social": 4,
      "growth": 3,
      "linguistic": 1,
      "artistic": 1,
      "logical": 1
    },
    "d": {
      "logical": 4,
      "conventional": 3,
      "linguistic": 1,
      "artistic": 1,
      "social": 1
    }
  },
  "sq33": {
    "a": {
      "enterprising": 4,
      "social": 3,
      "investigative": 1,
      "conventional": 1
    },
    "b": {
      "social": 4,
      "growth": 3,
      "enterprising": 1,
      "investigative": 1,
      "conventional": 1
    },
    "c": {
      "investigative": 4,
      "logical": 3,
      "enterprising": 1,
      "social": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "grit": 3,
      "enterprising": 1,
      "social": 1,
      "investigative": 1
    }
  },
  "sq34": {
    "a": {
      "social": 4,
      "growth": 3,
      "logical": 1,
      "grit": 1,
      "artistic": 1
    },
    "b": {
      "logical": 4,
      "conventional": 3,
      "social": 1,
      "grit": 1,
      "artistic": 1
    },
    "c": {
      "grit": 4,
      "social": 3,
      "logical": 1,
      "artistic": 1
    },
    "d": {
      "artistic": 4,
      "linguistic": 3,
      "social": 1,
      "logical": 1,
      "grit": 1
    }
  },
  "sq35": {
    "a": {
      "linguistic": 4,
      "artistic": 3,
      "logical": 1,
      "social": 1
    },
    "b": {
      "logical": 4,
      "numerical": 3,
      "linguistic": 1,
      "social": 1,
      "artistic": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "artistic": 1
    },
    "d": {
      "artistic": 3,
      "linguistic": 1,
      "logical": 1,
      "social": 1
    }
  },
  "sq36": {
    "a": {
      "social": 4,
      "growth": 4
    },
    "b": {
      "social": 3,
      "growth": 3
    },
    "c": {
      "social": 2,
      "growth": 2
    },
    "d": {
      "social": 1,
      "growth": 1
    }
  },
  "sq37": {
    "a": {
      "social": 4,
      "enterprising": 4
    },
    "b": {
      "social": 3,
      "enterprising": 3
    },
    "c": {
      "social": 2,
      "enterprising": 2
    },
    "d": {
      "social": 1,
      "enterprising": 1
    }
  },
  "sq38": {
    "a": {
      "linguistic": 4,
      "social": 3,
      "conventional": 1,
      "enterprising": 1
    },
    "b": {
      "social": 4,
      "linguistic": 3,
      "conventional": 1,
      "enterprising": 1
    },
    "c": {
      "conventional": 4,
      "logical": 3,
      "linguistic": 1,
      "social": 1,
      "enterprising": 1
    },
    "d": {
      "enterprising": 4,
      "social": 3,
      "linguistic": 1,
      "conventional": 1
    }
  },
  "sq39": {
    "a": {
      "growth": 4,
      "social": 4
    },
    "b": {
      "growth": 3,
      "social": 3
    },
    "c": {
      "growth": 2,
      "social": 2
    },
    "d": {
      "growth": 1,
      "social": 1
    }
  },
  "sq40": {
    "a": {
      "social": 4,
      "enterprising": 4
    },
    "b": {
      "social": 3,
      "enterprising": 3
    },
    "c": {
      "social": 2,
      "enterprising": 2
    },
    "d": {
      "social": 1,
      "enterprising": 1
    }
  },
  "sq41": {
    "a": {
      "growth": 4,
      "logical": 4
    },
    "b": {
      "growth": 3,
      "logical": 3
    },
    "c": {
      "growth": 2,
      "logical": 2
    },
    "d": {
      "growth": 1,
      "logical": 1
    }
  },
  "sq42": {
    "a": {
      "grit": 4,
      "growth": 4
    },
    "b": {
      "grit": 3,
      "growth": 3
    },
    "c": {
      "grit": 2,
      "growth": 2
    },
    "d": {
      "grit": 1,
      "growth": 1
    }
  },
  "sq43": {
    "a": {
      "growth": 4,
      "enterprising": 4
    },
    "b": {
      "growth": 3,
      "enterprising": 3
    },
    "c": {
      "growth": 2,
      "enterprising": 2
    },
    "d": {
      "growth": 1,
      "enterprising": 1
    }
  },
  "sq44": {
    "a": {
      "grit": 4,
      "conventional": 4
    },
    "b": {
      "grit": 3,
      "conventional": 3
    },
    "c": {
      "grit": 2,
      "conventional": 2
    },
    "d": {
      "grit": 1,
      "conventional": 1
    }
  },
  "sq45": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "sq46": {
    "a": {
      "grit": 4,
      "growth": 4
    },
    "b": {
      "grit": 3,
      "growth": 3
    },
    "c": {
      "grit": 2,
      "growth": 2
    },
    "d": {
      "grit": 1,
      "growth": 1
    }
  },
  "sq47": {
    "a": {
      "growth": 4,
      "realistic": 4
    },
    "b": {
      "growth": 3,
      "realistic": 3
    },
    "c": {
      "growth": 2,
      "realistic": 2
    },
    "d": {
      "growth": 1,
      "realistic": 1
    }
  },
  "sq48": {
    "a": {
      "grit": 4,
      "growth": 4
    },
    "b": {
      "grit": 3,
      "growth": 3
    },
    "c": {
      "grit": 2,
      "growth": 2
    },
    "d": {
      "grit": 1,
      "growth": 1
    }
  },
  "sq49": {
    "a": {
      "growth": 4,
      "curiosity": 4
    },
    "b": {
      "growth": 3,
      "curiosity": 3
    },
    "c": {
      "growth": 2,
      "curiosity": 2
    },
    "d": {
      "growth": 1,
      "curiosity": 1
    }
  },
  "sq50": {
    "a": {
      "grit": 4,
      "conventional": 4
    },
    "b": {
      "grit": 3,
      "conventional": 3
    },
    "c": {
      "grit": 2,
      "conventional": 2
    },
    "d": {
      "grit": 1,
      "conventional": 1
    }
  },
  "sq51": {
    "a": {
      "realistic": 4,
      "curiosity": 3,
      "social": 1,
      "investigative": 1,
      "conventional": 1
    },
    "b": {
      "social": 4,
      "linguistic": 3,
      "realistic": 1,
      "investigative": 1,
      "conventional": 1
    },
    "c": {
      "investigative": 4,
      "conventional": 3,
      "realistic": 1,
      "social": 1
    },
    "d": {
      "conventional": 4,
      "growth": 3,
      "realistic": 1,
      "social": 1,
      "investigative": 1
    }
  },
  "sq52": {
    "a": {
      "social": 4,
      "realistic": 3,
      "investigative": 1,
      "conventional": 1
    },
    "b": {
      "investigative": 4,
      "linguistic": 3,
      "social": 1,
      "realistic": 1,
      "conventional": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "social": 1,
      "investigative": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "logical": 3,
      "social": 1,
      "investigative": 1,
      "realistic": 1
    }
  },
  "sq53": {
    "a": {
      "linguistic": 4,
      "enterprising": 3,
      "social": 1,
      "conventional": 1
    },
    "b": {
      "social": 4,
      "growth": 3,
      "linguistic": 1,
      "conventional": 1
    },
    "c": {
      "conventional": 4,
      "numerical": 3,
      "linguistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "conventional": 1
    }
  },
  "sq54": {
    "a": {
      "artistic": 4,
      "logical": 3,
      "investigative": 1,
      "growth": 1,
      "conventional": 1
    },
    "b": {
      "investigative": 4,
      "artistic": 3,
      "growth": 1,
      "conventional": 1
    },
    "c": {
      "growth": 4,
      "curiosity": 3,
      "artistic": 1,
      "investigative": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "numerical": 3,
      "artistic": 1,
      "investigative": 1,
      "growth": 1
    }
  },
  "sq55": {
    "a": {
      "numerical": 4,
      "investigative": 3,
      "conventional": 1,
      "logical": 1
    },
    "b": {
      "investigative": 4,
      "conventional": 3,
      "numerical": 1,
      "logical": 1
    },
    "c": {
      "conventional": 4,
      "logical": 3,
      "numerical": 1,
      "investigative": 1
    },
    "d": {
      "logical": 4,
      "investigative": 3,
      "numerical": 1,
      "conventional": 1
    }
  },
  "sq56": {
    "a": {
      "growth": 4,
      "curiosity": 3,
      "conventional": 1,
      "enterprising": 1
    },
    "b": {
      "conventional": 4,
      "enterprising": 3,
      "growth": 1
    },
    "c": {
      "conventional": 4,
      "realistic": 3,
      "growth": 1,
      "enterprising": 1
    },
    "d": {
      "enterprising": 4,
      "growth": 3,
      "conventional": 1
    }
  },
  "sq57": {
    "a": {
      "investigative": 4,
      "linguistic": 3,
      "enterprising": 1,
      "conventional": 1,
      "realistic": 1
    },
    "b": {
      "enterprising": 4,
      "growth": 3,
      "investigative": 1,
      "conventional": 1,
      "realistic": 1
    },
    "c": {
      "conventional": 4,
      "numerical": 3,
      "investigative": 1,
      "enterprising": 1,
      "realistic": 1
    },
    "d": {
      "realistic": 4,
      "curiosity": 3,
      "investigative": 1,
      "enterprising": 1,
      "conventional": 1
    }
  },
  "sq58": {
    "a": {
      "investigative": 4,
      "conventional": 3,
      "social": 1,
      "realistic": 1
    },
    "b": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "realistic": 1,
      "conventional": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "investigative": 1,
      "social": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "numerical": 3,
      "investigative": 1,
      "social": 1,
      "realistic": 1
    }
  },
  "sq59": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "social": 1,
      "growth": 1,
      "realistic": 1
    },
    "b": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "growth": 1,
      "realistic": 1
    },
    "c": {
      "growth": 4,
      "logical": 3,
      "investigative": 1,
      "social": 1,
      "realistic": 1
    },
    "d": {
      "realistic": 4,
      "grit": 3,
      "investigative": 1,
      "social": 1,
      "growth": 1
    }
  },
  "sq60": {
    "a": {
      "realistic": 4,
      "growth": 3,
      "conventional": 1,
      "social": 1,
      "numerical": 1
    },
    "b": {
      "conventional": 4,
      "logical": 3,
      "realistic": 1,
      "social": 1,
      "numerical": 1
    },
    "c": {
      "social": 4,
      "realistic": 3,
      "conventional": 1,
      "numerical": 1
    },
    "d": {
      "numerical": 4,
      "enterprising": 3,
      "realistic": 1,
      "conventional": 1,
      "social": 1
    }
  },
  "sq61": {
    "a": {
      "investigative": 4,
      "realistic": 3,
      "growth": 1,
      "social": 1,
      "enterprising": 1
    },
    "b": {
      "growth": 4,
      "curiosity": 3,
      "investigative": 1,
      "social": 1,
      "enterprising": 1
    },
    "c": {
      "social": 4,
      "enterprising": 3,
      "investigative": 1,
      "growth": 1
    },
    "d": {
      "enterprising": 4,
      "grit": 3,
      "investigative": 1,
      "growth": 1,
      "social": 1
    }
  },
  "sq62": {
    "a": {
      "enterprising": 4,
      "numerical": 3,
      "investigative": 1,
      "social": 1,
      "artistic": 1
    },
    "b": {
      "investigative": 4,
      "curiosity": 3,
      "enterprising": 1,
      "social": 1,
      "artistic": 1
    },
    "c": {
      "social": 4,
      "growth": 3,
      "enterprising": 1,
      "investigative": 1,
      "artistic": 1
    },
    "d": {
      "artistic": 4,
      "growth": 3,
      "enterprising": 1,
      "investigative": 1,
      "social": 1
    }
  },
  "sq63": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "sq64": {
    "a": {
      "social": 4,
      "linguistic": 3,
      "enterprising": 1,
      "conventional": 1,
      "investigative": 1
    },
    "b": {
      "enterprising": 4,
      "growth": 3,
      "social": 1,
      "conventional": 1,
      "investigative": 1
    },
    "c": {
      "conventional": 4,
      "grit": 3,
      "social": 1,
      "enterprising": 1,
      "investigative": 1
    },
    "d": {
      "investigative": 4,
      "curiosity": 3,
      "social": 1,
      "enterprising": 1,
      "conventional": 1
    }
  },
  "sq65": {
    "a": {
      "grit": 4,
      "growth": 4
    },
    "b": {
      "grit": 3,
      "growth": 3
    },
    "c": {
      "grit": 2,
      "growth": 2
    },
    "d": {
      "grit": 1,
      "growth": 1
    }
  },
  "sq66": {
    "a": {
      "growth": 4,
      "curiosity": 4
    },
    "b": {
      "growth": 3,
      "curiosity": 3
    },
    "c": {
      "growth": 2,
      "curiosity": 2
    },
    "d": {
      "growth": 1,
      "curiosity": 1
    }
  },
  "sq67": {
    "a": {
      "conventional": 4,
      "grit": 3,
      "enterprising": 1,
      "investigative": 1,
      "social": 1
    },
    "b": {
      "enterprising": 4,
      "growth": 3,
      "conventional": 1,
      "investigative": 1,
      "social": 1
    },
    "c": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1,
      "enterprising": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "enterprising": 3,
      "conventional": 1,
      "investigative": 1
    }
  },
  "sq68": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "sq69": {
    "a": {
      "growth": 4,
      "social": 4
    },
    "b": {
      "growth": 3,
      "social": 3
    },
    "c": {
      "growth": 2,
      "social": 2
    },
    "d": {
      "growth": 1,
      "social": 1
    }
  },
  "sq70": {
    "a": {
      "enterprising": 4,
      "grit": 4
    },
    "b": {
      "enterprising": 3,
      "grit": 3
    },
    "c": {
      "enterprising": 2,
      "grit": 2
    },
    "d": {
      "enterprising": 1,
      "grit": 1
    }
  },
  "sq71": {
    "a": {
      "curiosity": 4,
      "growth": 3,
      "social": 1,
      "investigative": 1,
      "logical": 1
    },
    "b": {
      "social": 4,
      "growth": 3,
      "curiosity": 1,
      "investigative": 1,
      "logical": 1
    },
    "c": {
      "investigative": 4,
      "realistic": 3,
      "curiosity": 1,
      "social": 1,
      "logical": 1
    },
    "d": {
      "logical": 4,
      "growth": 3,
      "curiosity": 1,
      "social": 1,
      "investigative": 1
    }
  },
  "sq72": {
    "a": {
      "growth": 4,
      "logical": 4
    },
    "b": {
      "growth": 3,
      "logical": 3
    },
    "c": {
      "growth": 2,
      "logical": 2
    },
    "d": {
      "growth": 1,
      "logical": 1
    }
  },
  "sq73": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "artistic": 1,
      "social": 1,
      "conventional": 1
    },
    "b": {
      "artistic": 3,
      "logical": 1,
      "social": 1,
      "conventional": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "artistic": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "numerical": 3,
      "logical": 1,
      "artistic": 1,
      "social": 1
    }
  },
  "sq74": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "sq75": {
    "a": {
      "growth": 4,
      "social": 4
    },
    "b": {
      "growth": 3,
      "social": 3
    },
    "c": {
      "growth": 2,
      "social": 2
    },
    "d": {
      "growth": 1,
      "social": 1
    }
  },
  "sq76": {
    "a": {
      "growth": 4,
      "curiosity": 4
    },
    "b": {
      "growth": 3,
      "curiosity": 3
    },
    "c": {
      "growth": 2,
      "curiosity": 2
    },
    "d": {
      "growth": 1,
      "curiosity": 1
    }
  },
  "sq77": {
    "a": {
      "realistic": 3,
      "artistic": 1,
      "linguistic": 1,
      "logical": 1
    },
    "b": {
      "artistic": 3,
      "realistic": 1,
      "linguistic": 1,
      "logical": 1
    },
    "c": {
      "linguistic": 4,
      "social": 3,
      "realistic": 1,
      "artistic": 1,
      "logical": 1
    },
    "d": {
      "logical": 4,
      "numerical": 3,
      "realistic": 1,
      "artistic": 1,
      "linguistic": 1
    }
  },
  "sq78": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "sq79": {
    "a": {
      "growth": 4,
      "logical": 4
    },
    "b": {
      "growth": 3,
      "logical": 3
    },
    "c": {
      "growth": 2,
      "logical": 2
    },
    "d": {
      "growth": 1,
      "logical": 1
    }
  },
  "sq80": {
    "a": {
      "growth": 4,
      "curiosity": 4
    },
    "b": {
      "growth": 3,
      "curiosity": 3
    },
    "c": {
      "growth": 2,
      "curiosity": 2
    },
    "d": {
      "growth": 1,
      "curiosity": 1
    }
  },
  "sq81": {
    "a": {
      "enterprising": 4,
      "logical": 3,
      "conventional": 1,
      "growth": 1
    },
    "b": {
      "conventional": 4,
      "numerical": 3,
      "enterprising": 1,
      "growth": 1
    },
    "c": {
      "conventional": 4,
      "grit": 3,
      "enterprising": 1,
      "growth": 1
    },
    "d": {
      "growth": 4,
      "grit": 3,
      "enterprising": 1,
      "conventional": 1
    }
  },
  "sq82": {
    "a": {
      "conventional": 4,
      "grit": 4
    },
    "b": {
      "conventional": 3,
      "grit": 3
    },
    "c": {
      "conventional": 2,
      "grit": 2
    },
    "d": {
      "conventional": 1,
      "grit": 1
    }
  },
  "sq83": {
    "a": {
      "investigative": 4,
      "conventional": 3,
      "realistic": 1,
      "enterprising": 1,
      "social": 1
    },
    "b": {
      "realistic": 4,
      "enterprising": 3,
      "investigative": 1,
      "social": 1
    },
    "c": {
      "enterprising": 4,
      "growth": 3,
      "investigative": 1,
      "realistic": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "realistic": 1,
      "enterprising": 1
    }
  },
  "sq84": {
    "a": {
      "grit": 4,
      "growth": 4
    },
    "b": {
      "grit": 3,
      "growth": 3
    },
    "c": {
      "grit": 2,
      "growth": 2
    },
    "d": {
      "grit": 1,
      "growth": 1
    }
  },
  "sq85": {
    "a": {
      "conventional": 4,
      "numerical": 3,
      "investigative": 1,
      "realistic": 1,
      "social": 1
    },
    "b": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1,
      "realistic": 1,
      "social": 1
    },
    "c": {
      "realistic": 4,
      "grit": 3,
      "conventional": 1,
      "investigative": 1,
      "social": 1
    },
    "d": {
      "social": 4,
      "linguistic": 3,
      "conventional": 1,
      "investigative": 1,
      "realistic": 1
    }
  },
  "sq86": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "sq87": {
    "a": {
      "conventional": 4,
      "enterprising": 4
    },
    "b": {
      "conventional": 3,
      "enterprising": 3
    },
    "c": {
      "conventional": 2,
      "enterprising": 2
    },
    "d": {
      "conventional": 1,
      "enterprising": 1
    }
  },
  "sq88": {
    "a": {
      "growth": 4,
      "curiosity": 4
    },
    "b": {
      "growth": 3,
      "curiosity": 3
    },
    "c": {
      "growth": 2,
      "curiosity": 2
    },
    "d": {
      "growth": 1,
      "curiosity": 1
    }
  },
  "sq89": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "realistic": 1,
      "social": 1,
      "conventional": 1
    },
    "b": {
      "realistic": 4,
      "enterprising": 3,
      "investigative": 1,
      "social": 1,
      "conventional": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "investigative": 1,
      "realistic": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "numerical": 3,
      "investigative": 1,
      "realistic": 1,
      "social": 1
    }
  },
  "sq90": {
    "a": {
      "growth": 4,
      "grit": 4
    },
    "b": {
      "growth": 3,
      "grit": 3
    },
    "c": {
      "growth": 2,
      "grit": 2
    },
    "d": {
      "growth": 1,
      "grit": 1
    }
  },
  "sq91": {
    "a": {
      "investigative": 4,
      "conventional": 3,
      "logical": 1
    },
    "b": {
      "investigative": 4,
      "logical": 3,
      "conventional": 1
    },
    "c": {
      "logical": 4,
      "linguistic": 3,
      "investigative": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "linguistic": 3,
      "investigative": 1,
      "logical": 1
    }
  },
  "sq92": {
    "a": {
      "investigative": 4,
      "logical": 4
    },
    "b": {
      "investigative": 3,
      "logical": 3
    },
    "c": {
      "investigative": 2,
      "logical": 2
    },
    "d": {
      "investigative": 1,
      "logical": 1
    }
  },
  "sq93": {
    "a": {
      "conventional": 4,
      "social": 4
    },
    "b": {
      "conventional": 3,
      "social": 3
    },
    "c": {
      "conventional": 2,
      "social": 2
    },
    "d": {
      "conventional": 1,
      "social": 1
    }
  },
  "sq94": {
    "a": {
      "logical": 4,
      "investigative": 3,
      "numerical": 1,
      "social": 1,
      "conventional": 1
    },
    "b": {
      "numerical": 4,
      "investigative": 3,
      "logical": 1,
      "social": 1,
      "conventional": 1
    },
    "c": {
      "social": 4,
      "linguistic": 3,
      "logical": 1,
      "numerical": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "logical": 3,
      "numerical": 1,
      "social": 1
    }
  },
  "sq95": {
    "a": {
      "conventional": 4,
      "grit": 4
    },
    "b": {
      "conventional": 3,
      "grit": 3
    },
    "c": {
      "conventional": 2,
      "grit": 2
    },
    "d": {
      "conventional": 1,
      "grit": 1
    }
  },
  "sq96": {
    "a": {
      "investigative": 4,
      "logical": 4
    },
    "b": {
      "investigative": 3,
      "logical": 3
    },
    "c": {
      "investigative": 2,
      "logical": 2
    },
    "d": {
      "investigative": 1,
      "logical": 1
    }
  },
  "sq97": {
    "a": {
      "social": 4,
      "growth": 4
    },
    "b": {
      "social": 3,
      "growth": 3
    },
    "c": {
      "social": 2,
      "growth": 2
    },
    "d": {
      "social": 1,
      "growth": 1
    }
  },
  "sq98": {
    "a": {
      "investigative": 4,
      "curiosity": 3,
      "logical": 1,
      "artistic": 1,
      "conventional": 1
    },
    "b": {
      "logical": 4,
      "grit": 3,
      "investigative": 1,
      "artistic": 1,
      "conventional": 1
    },
    "c": {
      "artistic": 4,
      "growth": 3,
      "investigative": 1,
      "logical": 1,
      "conventional": 1
    },
    "d": {
      "conventional": 4,
      "logical": 3,
      "investigative": 1,
      "artistic": 1
    }
  },
  "sq99": {
    "a": {
      "conventional": 4,
      "social": 4
    },
    "b": {
      "conventional": 3,
      "social": 3
    },
    "c": {
      "conventional": 2,
      "social": 2
    },
    "d": {
      "conventional": 1,
      "social": 1
    }
  },
  "sq100": {
    "a": {
      "investigative": 4,
      "logical": 3,
      "social": 1,
      "conventional": 1,
      "enterprising": 1
    },
    "b": {
      "social": 4,
      "growth": 3,
      "investigative": 1,
      "conventional": 1,
      "enterprising": 1
    },
    "c": {
      "conventional": 4,
      "grit": 3,
      "investigative": 1,
      "social": 1,
      "enterprising": 1
    },
    "d": {
      "enterprising": 4,
      "growth": 3,
      "investigative": 1,
      "social": 1,
      "conventional": 1
    }
  }
};
