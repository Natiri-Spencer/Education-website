"""Define URL for educations app."""
from django.urls import path
from django.views.generic import TemplateView
from .import views
from .whiteboard_recognition import recognize_handwriting
from . import whiteboard_offline
from .curriculum_lessons import fertilization_lesson, fertilization_asset, pregnancy_lesson, pregnancy_asset, adolescence_lesson, adolescence_asset
from .curriculum_lessons import reproductive_system_lesson, reproductive_system_asset
from .curriculum_lessons import microscope_assembly_lesson, microscope_assembly_asset
from .curriculum_lessons import diffusion_asset, uploaded_video_asset

app_name = 'educations'

urlpatterns = [
    path('grade-9/mathematics/scale-drawing/', TemplateView.as_view(template_name='educations/grade9_bearings.xhtml'), name='scale_drawing_lab'),
    path('grade-9/mathematics/coordinates-and-graphs/', TemplateView.as_view(template_name='educations/grade9_graphs.xhtml'), name='grade9_graphs_lab'),
    path('grade-8/integrated-science/diffusion/media/<slug:kind>/', diffusion_asset, name='diffusion_asset'),
    path('videos/<int:pk>/media/', uploaded_video_asset, name='uploaded_video_asset'),
    path('grade-8/integrated-science/force-and-energy/pressure-in-liquids/', TemplateView.as_view(template_name='educations/liquid_pressure.xhtml'), name='liquid_pressure_lab'),
    path('grade-8/integrated-science/force-and-energy/pressure-in-solids/', TemplateView.as_view(template_name='educations/solid_pressure.xhtml'), name='solid_pressure_lab'),
    path('grade-8/integrated-science/living-things-and-environment/plant-cell-model/', TemplateView.as_view(template_name='educations/cell_builder.xhtml', extra_context={'cell_kind': 'plant'}), name='plant_cell_builder_lab'),
    path('grade-8/integrated-science/living-things-and-environment/animal-cell-model/', TemplateView.as_view(template_name='educations/cell_builder.xhtml', extra_context={'cell_kind': 'animal'}), name='animal_cell_builder_lab'),
    path('grade-8/integrated-science/living-things-and-environment/plant-and-animal-cells/', TemplateView.as_view(template_name='educations/cell_microscope.xhtml'), name='cell_microscope_lab'),
    path('grade-8/integrated-science/mixtures-elements-and-compounds/temporary-chemical-changes/', TemplateView.as_view(template_name='educations/copper_sulphate.xhtml'), name='copper_sulphate_lab'),
    path('grade-8/integrated-science/mixtures-elements-and-compounds/structure-of-an-atom/', TemplateView.as_view(template_name='educations/atom_builder.xhtml'), name='atom_builder_lab'),
    path('grade-9/integrated-science/force-and-energy/slinky-waves/', TemplateView.as_view(template_name='educations/slinky_waves.xhtml'), name='slinky_waves_lab'),
    path('grade-9/integrated-science/force-and-energy/curved-mirrors/convex-image-formation/', TemplateView.as_view(template_name='educations/convex_images.xhtml'), name='convex_images_lab'),
    path('grade-9/integrated-science/force-and-energy/curved-mirrors/image-formation/', TemplateView.as_view(template_name='educations/concave_images.xhtml'), name='concave_images_lab'),
    path('grade-9/integrated-science/force-and-energy/curved-mirrors/', TemplateView.as_view(template_name='educations/curved_mirrors.xhtml'), name='curved_mirrors_lab'),
    path('grade-7/integrated-science/scientific-investigation/microscope/', TemplateView.as_view(template_name='educations/microscope.xhtml'), name='microscope_lab'),
    path('grade-7/integrated-science/scientific-investigation/microscope/assembly-guide/', microscope_assembly_lesson, name='microscope_assembly_lesson'),
    path('grade-7/integrated-science/scientific-investigation/microscope/assembly-guide/media/<slug:kind>/', microscope_assembly_asset, name='microscope_assembly_asset'),
    path('grade-7/integrated-science/living-things-and-environment/human-urinary-system/', TemplateView.as_view(template_name='educations/human_urinary_system.xhtml'), name='human_urinary_system_lab'),
    path('grade-7/integrated-science/living-things-and-environment/human-skin/', TemplateView.as_view(template_name='educations/human_skin.xhtml'), name='human_skin_lab'),
    path('grade-7/integrated-science/living-things-and-environment/female-reproductive-system/', reproductive_system_lesson, {'system': 'female'}, name='female_system_lesson'),
    path('grade-7/integrated-science/living-things-and-environment/female-reproductive-system/media/<slug:kind>/', reproductive_system_asset, {'system': 'female'}, name='female_system_asset'),
    path('grade-7/integrated-science/living-things-and-environment/male-reproductive-system/', reproductive_system_lesson, {'system': 'male'}, name='male_system_lesson'),
    path('grade-7/integrated-science/living-things-and-environment/male-reproductive-system/media/<slug:kind>/', reproductive_system_asset, {'system': 'male'}, name='male_system_asset'),
    path('grade-7/integrated-science/living-things-and-environment/physical-changes-during-adolescence/', adolescence_lesson, name='adolescence_lesson'),
    path('grade-7/integrated-science/living-things-and-environment/physical-changes-during-adolescence/media/<slug:kind>/', adolescence_asset, name='adolescence_asset'),
    path('grade-7/integrated-science/living-things-and-environment/implantation-and-pregnancy/', pregnancy_lesson, name='pregnancy_lesson'),
    path('grade-7/integrated-science/living-things-and-environment/implantation-and-pregnancy/media/<slug:kind>/', pregnancy_asset, name='pregnancy_asset'),
    path('grade-7/integrated-science/living-things-and-environment/fertilisation/', fertilization_lesson, name='fertilization_lesson'),
    path('grade-7/integrated-science/living-things-and-environment/fertilisation/media/<slug:kind>/', fertilization_asset, name='fertilization_asset'),
    # Homepage
    path('', views.home, name='home'),
    path('pdfs/', views.pdf_list, name='pdf_list'),
    path('videos/', views.video_list, name='video_list'),
    path('images/', views.image_list, name='image_list'),
    path('courses/', views.course_catalog, name='course_catalog'),
    path('whiteboard/', views.whiteboard, name='whiteboard'),
    path('whiteboard/service-worker.js', whiteboard_offline.service_worker, name='whiteboard_service_worker'),
    path('whiteboard/pdf.worker.mjs', whiteboard_offline.pdf_worker, name='whiteboard_pdf_worker'),
    path('whiteboard/offline-assets/', whiteboard_offline.assets, name='whiteboard_offline_assets'),
    path('whiteboard/offline/', whiteboard_offline.shell, name='whiteboard_offline_shell'),
    path('whiteboard/recognize/', recognize_handwriting, name='whiteboard_recognize'),
    path('courses/<slug:slug>/', views.course_detail, name='course_detail'),
    path('courses/<slug:slug>/modules/<int:module_id>/', views.course_module, name='course_module'),
    path('courses/<slug:slug>/checkout/', views.course_checkout, name='course_checkout'),
    path('enrollment/<int:enrollment_id>/', views.enrollment_status, name='enrollment_status'),
    # Upload routes (staff/admin only)
    path('upload/pdf/', views.upload_pdf, name='upload_pdf'),
    path('upload/video/', views.upload_video, name='upload_video'),
    path('upload/image/', views.upload_image, name='upload_image'),

    # Grade-specific resources
    path('grade/<int:grade_id>/resources/', views.grade_resources, name='grade_resources'),
    path('subject/<int:subject_id>/resources/', views.subject_resources, name='subject_resources'),

]
