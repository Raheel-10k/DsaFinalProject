/**
 * Prim's Algorithm for Minimum Spanning Tree (MST)
 * 
 * Time Complexity: O(V^2) - suitable for this simple assignment without external Priority Queue libraries.
 * 
 * @param {Array} locations - List of vertices
 * @param {Array} connections - List of weighted edges
 * @returns {Object} - { mstEdges: Array, originalCost: Number, optimizedCost: Number, savings: Number, savingsPercentage: Number }
 */
function runPrimsAlgorithm(locations, connections) {
  if (!locations || locations.length < 2) throw new Error("Need at least 2 locations");
  
  const V = locations.length;
  const originalCost = connections.reduce((sum, c) => sum + Number(c.cost), 0);
  const mstEdges = [];
  const stepByStep = []; // Track logic for step-by-step validation
  let optimizedCost = 0;

  // Track visited nodes
  const visited = new Set();
  visited.add(locations[0].id);

  // While we haven't visited all nodes
  while (visited.size < locations.length) {
    let minEdge = null;
    let minCost = Infinity;

    // Find the minimum weight edge connecting a visited node to an unvisited node
    for (const edge of connections) {
      const fromVisited = visited.has(edge.from);
      const toVisited = visited.has(edge.to);

      // XOR condition: exactly one end is visited (avoids loop lines!)
      if (fromVisited !== toVisited) {
        if (edge.cost < minCost) {
          minCost = edge.cost;
          minEdge = edge;
        }
      }
    }

    if (!minEdge) {
      throw new Error('Graph is disconnected. Cannot form MST spanning all locations.');
    }

    // Add the unvisited node to visited set
    const newNode = visited.has(minEdge.from) ? minEdge.to : minEdge.from;
    visited.add(newNode);
    
    // Add edge to MST
    mstEdges.push(minEdge.id);
    optimizedCost += minEdge.cost;
    
    // Record the step
    stepByStep.push({
      edgeId: minEdge.id,
      cost: minEdge.cost,
      reason: `Selected cheapest available edge (₹${minEdge.cost}) connecting to new node without creating a loop.`
    });
  }

  const savings = originalCost - optimizedCost;
  const savingsPercentage = originalCost === 0 ? 0 : Math.round((savings / originalCost) * 100);

  return {
    originalCost,
    optimizedCost,
    savings,
    savingsPercentage,
    mstEdges,
    stepByStep
  };
}

module.exports = { runPrimsAlgorithm };
