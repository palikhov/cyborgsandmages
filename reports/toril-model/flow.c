/* Routing and terrain transects, fixed Toril grid. Compile with -O3 -shared. */
#ifdef _WIN32
#define API __declspec(dllexport)
#else
#define API
#endif
#define W 10000
#define N 50000000
static const int off[8]={1,W+1,W,W-1,-1,-W-1,-W,-W+1};
static const unsigned char dir[8]={1,2,4,8,16,32,64,128};
typedef struct {int count; int *ids; double *level;} Queue;
static void push(Queue *q,int p, double value){
    int i=++q->count;
    q->level[p]=value;
    while(i>1 && q->level[q->ids[i/2]]>value){
        q->ids[i]=q->ids[i/2];i/=2;
    }
    q->ids[i]=p;
}
static int pop(Queue *q){
    int p=q->ids[1], last=q->ids[q->count--],i=1;
    while(2*i<=q->count){
        int j=i*2;
        if(j<q->count && q->level[q->ids[j+1]]<q->level[q->ids[j]])j++;
        if(q->level[last]<=q->level[q->ids[j]])break;
        q->ids[i]=q->ids[j]; i=j;
    }
    q->ids[i]=last;
    return p;
}
/* water labels >0, all coastal outlets and resolved river parents fixed.
   rivers already ordered downstream first. Temporary levels break ties on flats. */
API int route(unsigned char *water,short *z,int *parent,int *order,int fixed,
              double *width,double *diag,double *area,int *heap,double *level,
              int *mouth,unsigned char *receiver,double *acc,unsigned char *d8, short *fill){
    Queue q={0,heap,level};
    int count=fixed;
    for(int i=0;i<fixed;i++)push(&q,order[i],-40000);
    for(int p=W;p<N-W;p++)if(!water[p]&&!parent[p]){
        int y=p/W;double best=1e8;
        for(int k=0;k<8;k++)if(water[p+off[k]]){
            double dist=k%2?diag[y]:k%4?1:width[y];
            if(dist<best){best=dist;parent[p]=p+off[k];}
        }
        if(parent[p])push(&q,p,z[p]);
    }
    while(q.count){
        int p=pop(&q),y=p/W;
        double v=level[p];
        if(v>-40000){
            order[count++]=p;
            if(!water[parent[p]]){
                double slope=0;
                for(int k=0;k<8;k++){
                    int r=p+off[k];
                    if(!parent[r]||water[r]||level[r]>=v)continue;
                    double dist=k%2?diag[y]:k%4?1:width[y];
                    double h=level[r]<-39000?z[r]:level[r];
                    double s=(v-h)/dist;
                    if(s>slope){parent[p]=r;slope=s;}
                }
            }
            fill[p]=(short)(v-z[p]+0.5);
        }
        for(int k=0;k<8;k++){
            int r=p+off[k]; if(water[r]||parent[r])continue;
            double dist=k%2?diag[y]:k%4?1:width[y];
            double h=v+dist*0.00001;
            parent[r]=p;
            push(&q,r,h>z[r]?h:z[r]);
        }
    }
    for(int i=0;i<count;i++){
        int p=order[i],r=parent[p];
        if(water[r]){mouth[p]=p+1;receiver[p]=water[r];}
        else {mouth[p]=mouth[r];receiver[p]=receiver[r];}
        if(!mouth[p]||!receiver[p])return -1;
        acc[p]=area[p/W];
        for(int k=0;k<8;k++)if(r-p==off[k])d8[p]=dir[k];
        if(!d8[p])return -2;
    }
    for(int i=count-1;i>=0;i--){
        int p=order[i];if(!water[parent[p]])acc[parent[p]]+=acc[p];
    }
    return count;
}
/* dx and row indices on sampled great circles. */
API void wind(unsigned char *water,short *z,int *dx,int *row,short *up,short *lee){
    for(int y=0;y<5000;y++){
        for(int x=0;x<W;x++){
            int p=y*W+x;if(water[p])continue;
            int lo=z[p],hi=z[p];
            for(int k=y*50;k<y*50+50;k++){
                int u=x+dx[k]; if(u<0)u+=W; if(u>=W)u-=W;
                int v=z[row[k]*W+u];
                if(v>hi)hi=v;
                if(k<y*50+10 && v<lo)lo=v;
            }
            up[p]=z[p]-lo;lee[p]=hi-z[p];
        }
    }
}
