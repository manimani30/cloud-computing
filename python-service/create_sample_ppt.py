from pptx import Presentation


def build_sample(path: str):
    prs = Presentation()

    slide1 = prs.slides.add_slide(prs.slide_layouts[1])
    slide1.shapes.title.text = "Cloud Computing Basics"
    slide1.placeholders[1].text = (
        "Cloud computing delivers servers, storage, and databases over the internet."
    )

    slide2 = prs.slides.add_slide(prs.slide_layouts[1])
    slide2.shapes.title.text = "Service Models"
    slide2.placeholders[1].text = (
        "Common models are IaaS, PaaS, and SaaS with different abstraction levels."
    )

    slide3 = prs.slides.add_slide(prs.slide_layouts[1])
    slide3.shapes.title.text = "Benefits"
    slide3.placeholders[1].text = (
        "Benefits include scalability, high availability, and cost optimization."
    )

    prs.save(path)


if __name__ == "__main__":
    build_sample("../sample-data/sample-cloud-ppt.pptx")
