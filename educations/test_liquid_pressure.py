from django.test import TestCase, override_settings
from django.urls import reverse
from html.parser import HTMLParser


@override_settings(STORAGES={
    'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
})
class LiquidPressureTests(TestCase):
    def test_liquid_pressure_has_learner_controls_and_explanation(self):
        response=self.client.get(reverse('educations:liquid_pressure_lab'))
        self.assertEqual(response.status_code,200)
        for id in ['lp-prediction','lp-shelf','lp-board','lp-mode','lp-level','lp-fill',
                   'lp-release','lp-pause','lp-depth','lp-observation','lp-record',
                   'lp-trials','lp-questions','lp-download']:
            self.assertContains(response,f'id="{id}"')
        self.assertContains(response,'atmospheric pressure is excluded')
        self.assertContains(response,'same outlet height')

    def test_dashboard_links_both_pressure_experiments_and_preserves_other_notebooks(self):
        response=self.client.get(reverse('virtual_labs_grade',kwargs={'grade':8}))
        self.assertEqual(response.status_code,200)
        for name in ['liquid_pressure_lab','solid_pressure_lab','plant_cell_builder_lab','cell_microscope_lab']:
            self.assertContains(response,reverse('educations:'+name))
        for id in ['lp-hub-log','sp-hub-log','cl-hub-log','cs-hub-log','ab-hub-log']:
            self.assertContains(response,f'id="{id}"')

    def test_recent_labs_keep_three_regions_and_unique_controls(self):
        class Parser(HTMLParser):
            def __init__(self):
                super().__init__();self.ids=[];self.classes=[]
            def handle_starttag(self,tag,attrs):
                attrs=dict(attrs)
                if 'id' in attrs:self.ids.append(attrs['id'])
                self.classes.extend(attrs.get('class','').split())
        for name in ['liquid_pressure_lab','solid_pressure_lab','plant_cell_builder_lab',
                     'animal_cell_builder_lab','cell_microscope_lab','copper_sulphate_lab']:
            with self.subTest(lab=name):
                response=self.client.get(reverse('educations:'+name))
                self.assertEqual(response.status_code,200)
                parser=Parser();parser.feed(response.content.decode())
                for region in ['science-lab-page','science-lab-procedure','science-lab-main','science-lab-shelf']:
                    self.assertIn(region,parser.classes)
                self.assertEqual(len(parser.ids),len(set(parser.ids)))
                self.assertContains(response,'science_lab_theme.css')

    def test_grade_dashboards_have_unique_active_ids_and_shared_theme(self):
        class Parser(HTMLParser):
            def __init__(self):
                super().__init__()
                self.ids=[]
                self.template_depth=0
            def handle_starttag(self,tag,attrs):
                if tag=='template':
                    self.template_depth+=1
                if not self.template_depth:
                    attrs=dict(attrs)
                    if 'id' in attrs:
                        self.ids.append(attrs['id'])
            def handle_endtag(self,tag):
                if tag=='template':
                    self.template_depth-=1
        for grade in [7,8,9]:
            with self.subTest(grade=grade):
                response=self.client.get(reverse('virtual_labs_grade',kwargs={'grade':grade}))
                self.assertEqual(response.status_code,200)
                parser=Parser()
                parser.feed(response.content.decode())
                self.assertEqual(len(parser.ids),len(set(parser.ids)))
                self.assertContains(response,'science_lab_theme.css')
