import os
import uvicorn
import random
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_methods=["GET"],
    allow_headers=["*"],
)

@app.get('/api/products')
def get_products(request: Request):
    args = request.query_params
    search_term = args.get('query', '').strip().casefold()
    products = [
        {
            'id': 32194202,
            'name': 'Apple',
            'description': 'This is an Apple fruit.',
            'image': '/uploads/apple.jpeg',
            'price': 89.45,
            'mrp': 99.00
        },
        {
            'id': 32328928,
            'name': 'Orange',
            'description': 'Orange fruit is good.',
            'image': '/uploads/orange.jpeg',
            'price': 45.58,
            'mrp': 55.60
        }
    ]

    import hashlib
    N = 11
    dataset = [] 
    for i in range(N):
        for item in products:
            if search_term and not any(
                search_term in item[field].casefold()
                for field in ('name', 'description')
            ):
                continue

            _id = hashlib.sha256(f"{item['id']}:{i}".encode('utf-8')).hexdigest()
            product = item.copy()
            product['id'] = _id
            dataset.append(product)
            
    random.shuffle(dataset)
    print(dataset)
    return {
        'status': 'OK',
        'results': dataset
    }


@app.get('/api/filters')
async def get_filters(request: Request):
    args = request.query_params
    filter_type = args.get('filter_type')
    print('Filter Type: {filter_type}')
    results = {
        'categoryOptions': [
            {'value': 'orange', 'label': 'Orange'},
            {'value': 'apple', 'label': 'Apple'},
            {'value': 'grape', 'label': 'Grape'}
        ],
        'sortOptions': [
            {'value': '-price', 'label': 'Price Low to High'},
            {'value': 'price', 'label': 'Price High to Low'},
        ],
        'ratingOptions': [
            {'value': '1', 'label': '1'},
            {'value': '2', 'label': '2'},
            {'value': '3', 'label': '3'},
            {'value': '4', 'label': '4'},
            {'value': '5', 'label': '5'},
        ],
        'availabilityOptions': [
            {'value': 'true', 'label': 'In Stock'},
            {'value': 'false', 'label': 'Out Of Stock'},
        ]
    }

    return {
        'status': 'OK',
        'results': results
    }


# Static files
UPLOAD_DIR = './uploads' 
os.makedirs(UPLOAD_DIR, exist_ok=True)
# Expose the 'uploads' folder at http://localhost:8000/api/uploads/<filename>
app.mount('/uploads', StaticFiles(directory=UPLOAD_DIR), name='uploads')

# Custom 
from fastapi import HTTPException
from fastapi.responses import FileResponse
@app.get('/file/{filepath_hash}')
async def get_file(filepath_hash: str):
    filepath = os.path.abspath(os.path.join(UPLOAD_DIR, filepath_hash))
    print('File: ', filepath)
    if not os.path.isfile(filepath):
        raise HTTPException(status_code=404, detail='Not found')

    return FileResponse(filepath)



if __name__ == '__main__':
    uvicorn.run(
        'main:app',
        reload=True
    )