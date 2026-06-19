import random

def generate_low_poly_svg(width=1920, height=1080, cols=8, rows=6):
    points = []
    for y in range(rows + 1):
        row = []
        for x in range(cols + 1):
            # Add some randomness to the grid points
            px = (x / cols) * width + (random.random() - 0.5) * (width / cols) * 0.8
            py = (y / rows) * height + (random.random() - 0.5) * (height / rows) * 0.8
            # Clamp points to the bounds
            px = max(0, min(width, px))
            py = max(0, min(height, py))
            row.append((px, py))
        points.append(row)

    # Colors: Purple, Blue, Teal
    colors = [
        "#667eea", "#764ba2", "#4facfe", "#00f2fe", 
        "#5a67d8", "#4c51bf", "#3c366b", "#2c7a7b",
        "#319795", "#38b2ac", "#4fd1c5"
    ]

    svg_content = f'<svg width="{width}" height="{height}" viewBox="0 0 {width} {height}" xmlns="http://www.w3.org/2000/svg">\n'
    svg_content += f'  <rect width="100%" height="100%" fill="{random.choice(colors)}" />\n'

    for y in range(rows):
        for x in range(cols):
            p1 = points[y][x]
            p2 = points[y][x+1]
            p3 = points[y+1][x]
            p4 = points[y+1][x+1]

            # Triangle 1
            c1 = random.choice(colors)
            svg_content += f'  <polygon points="{p1[0]},{p1[1]} {p2[0]},{p2[1]} {p3[0]},{p3[1]}" fill="{c1}" fill-opacity="0.6" />\n'
            
            # Triangle 2
            c2 = random.choice(colors)
            svg_content += f'  <polygon points="{p2[0]},{p2[1]} {p4[0]},{p4[1]} {p3[0]},{p3[1]}" fill="{c2}" fill-opacity="0.6" />\n'

    svg_content += '</svg>'
    return svg_content

if __name__ == "__main__":
    svg = generate_low_poly_svg()
    with open("c:/Users/nishi/homeservice/public/bg/geometric-pattern.svg", "w") as f:
        f.write(svg)
    print("SVG generated successfully at c:/Users/nishi/homeservice/public/bg/geometric-pattern.svg")
